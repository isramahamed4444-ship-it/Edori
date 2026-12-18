import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuoteDto } from './quotes.dto';
import { calculateFee, calculateDestinationAmount, isValidSomalilandPhone } from '../common/utils';
import { DEFAULT_QUOTE_EXPIRATION_SECONDS, RATE_PRECISION, WALLET_TYPES } from '../common/constants';

@Injectable()
export class QuotesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get current exchange rates
   */
  async getRates() {
    const rates = await this.prisma.exchangeRate.findMany({
      where: { isActive: true },
      select: {
        id: true,
        sourceWallet: true,
        destWallet: true,
        rate: true,
        feePercent: true,
        flatFee: true,
        minAmount: true,
        maxAmount: true,
        updatedAt: true,
      },
    });

    return {
      rates: rates.map((r) => ({
        ...r,
        displayRate: (r.rate / RATE_PRECISION).toFixed(4),
        displayFeePercent: (r.feePercent / 100).toFixed(2) + '%',
        displayFlatFee: (r.flatFee / 100).toFixed(2),
        displayMinAmount: (r.minAmount / 100).toFixed(2),
        displayMaxAmount: (r.maxAmount / 100).toFixed(2),
      })),
      isDemo: process.env.DEMO_MODE === 'true',
      disclaimer: process.env.DEMO_MODE === 'true'
        ? 'These are demo exchange rates for testing only. They do not represent real market rates.'
        : undefined,
    };
  }

  /**
   * Create a new exchange quote
   */
  async createQuote(userId: string, dto: CreateQuoteDto) {
    // Validate wallets
    if (!WALLET_TYPES.includes(dto.sourceWallet as any)) {
      throw new BadRequestException(`Invalid source wallet. Must be one of: ${WALLET_TYPES.join(', ')}`);
    }
    if (!WALLET_TYPES.includes(dto.destinationWallet as any)) {
      throw new BadRequestException(`Invalid destination wallet. Must be one of: ${WALLET_TYPES.join(', ')}`);
    }
    if (dto.sourceWallet === dto.destinationWallet) {
      throw new BadRequestException('Source and destination wallets must be different');
    }

    // Validate phones
    if (!isValidSomalilandPhone(dto.sourcePhone)) {
      throw new BadRequestException('Invalid source phone number');
    }
    if (!isValidSomalilandPhone(dto.destinationPhone)) {
      throw new BadRequestException('Invalid destination phone number');
    }

    // Validate amount (already in minor units)
    if (dto.amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    // Get exchange rate
    const rate = await this.prisma.exchangeRate.findFirst({
      where: {
        sourceWallet: dto.sourceWallet,
        destWallet: dto.destinationWallet,
        isActive: true,
      },
    });

    if (!rate) {
      throw new BadRequestException('Exchange rate not available for this corridor');
    }

    // Validate amount against limits
    if (dto.amount < rate.minAmount) {
      throw new BadRequestException(
        `Minimum amount is $${(rate.minAmount / 100).toFixed(2)}`,
      );
    }
    if (dto.amount > rate.maxAmount) {
      throw new BadRequestException(
        `Maximum amount is $${(rate.maxAmount / 100).toFixed(2)}`,
      );
    }

    // Calculate fee and destination amount using integer arithmetic
    const feeAmount = calculateFee(dto.amount, rate.feePercent, rate.flatFee);
    const destinationAmount = calculateDestinationAmount(dto.amount, rate.rate, feeAmount);

    if (destinationAmount <= 0) {
      throw new BadRequestException('Amount too small after fees');
    }

    // Get quote expiration
    let expirationSeconds = DEFAULT_QUOTE_EXPIRATION_SECONDS;
    const config = await this.prisma.adminConfig.findUnique({
      where: { key: 'quote_expiration_seconds' },
    });
    if (config) {
      const configValue = JSON.parse(config.value);
      expirationSeconds = configValue.value || DEFAULT_QUOTE_EXPIRATION_SECONDS;
    }

    const quoteExpiresAt = new Date(Date.now() + expirationSeconds * 1000);

    // Create transaction in QUOTED state
    const transaction = await this.prisma.transaction.create({
      data: {
        id: uuidv4(),
        idempotencyKey: dto.idempotencyKey || uuidv4(),
        userId,
        sourceWallet: dto.sourceWallet,
        destinationWallet: dto.destinationWallet,
        sourcePhone: dto.sourcePhone,
        destinationPhone: dto.destinationPhone,
        sourceAmount: dto.amount,
        destinationAmount,
        feeAmount,
        exchangeRate: rate.rate,
        status: 'QUOTED',
        quoteExpiresAt,
        isDemo: process.env.DEMO_MODE === 'true',
      },
    });

    return {
      quoteId: transaction.id,
      sourceWallet: transaction.sourceWallet,
      destinationWallet: transaction.destinationWallet,
      sourcePhone: transaction.sourcePhone,
      destinationPhone: transaction.destinationPhone,
      sourceAmount: transaction.sourceAmount,
      destinationAmount: transaction.destinationAmount,
      feeAmount: transaction.feeAmount,
      exchangeRate: transaction.exchangeRate,
      displaySourceAmount: (transaction.sourceAmount / 100).toFixed(2),
      displayDestinationAmount: (transaction.destinationAmount / 100).toFixed(2),
      displayFeeAmount: (transaction.feeAmount / 100).toFixed(2),
      displayExchangeRate: (transaction.exchangeRate / RATE_PRECISION).toFixed(4),
      quoteExpiresAt: transaction.quoteExpiresAt,
      isDemo: transaction.isDemo,
      status: transaction.status,
    };
  }

  /**
   * Get quote details
   */
  async getQuote(quoteId: string, userId: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id: quoteId, userId },
    });

    if (!transaction) {
      throw new NotFoundException('Quote not found');
    }

    // Check expiration
    const isExpired = transaction.quoteExpiresAt && transaction.quoteExpiresAt < new Date();
    if (isExpired && transaction.status === 'QUOTED') {
      await this.prisma.transaction.update({
        where: { id: transaction.id },
        data: { status: 'EXPIRED' },
      });
      transaction.status = 'EXPIRED';
    }

    return {
      quoteId: transaction.id,
      sourceWallet: transaction.sourceWallet,
      destinationWallet: transaction.destinationWallet,
      sourcePhone: transaction.sourcePhone,
      destinationPhone: transaction.destinationPhone,
      sourceAmount: transaction.sourceAmount,
      destinationAmount: transaction.destinationAmount,
      feeAmount: transaction.feeAmount,
      exchangeRate: transaction.exchangeRate,
      displaySourceAmount: (transaction.sourceAmount / 100).toFixed(2),
      displayDestinationAmount: (transaction.destinationAmount / 100).toFixed(2),
      displayFeeAmount: (transaction.feeAmount / 100).toFixed(2),
      displayExchangeRate: (transaction.exchangeRate / RATE_PRECISION).toFixed(4),
      quoteExpiresAt: transaction.quoteExpiresAt,
      isExpired: transaction.status === 'EXPIRED',
      isDemo: transaction.isDemo,
      status: transaction.status,
    };
  }
}
