import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DemoProviderAdapter } from '../providers/demo-provider.adapter';
import { isValidTransition } from '../common/utils';
import { TransactionStatus } from '../common/constants';
import { ExecuteTransactionDto } from './transactions.dto';

@Injectable()
export class TransactionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly demoProvider: DemoProviderAdapter,
  ) {}

  /**
   * Execute a quoted transaction
   */
  async executeTransaction(userId: string, dto: ExecuteTransactionDto) {
    // Find the quoted transaction
    const transaction = await this.prisma.transaction.findFirst({
      where: { id: dto.quoteId, userId },
    });

    if (!transaction) {
      throw new NotFoundException('Quote not found');
    }

    // Check idempotency
    if (dto.idempotencyKey) {
      const existing = await this.prisma.transaction.findFirst({
        where: {
          idempotencyKey: dto.idempotencyKey,
          status: { notIn: ['CREATED', 'QUOTED', 'EXPIRED', 'CANCELLED'] },
        },
      });
      if (existing) {
        // Return existing transaction for idempotent request
        return this.formatTransaction(existing);
      }
    }

    // Validate state transition
    if (!isValidTransition(transaction.status as TransactionStatus, 'AWAITING_AUTHORIZATION')) {
      throw new BadRequestException(
        `Cannot execute transaction in ${transaction.status} state`,
      );
    }

    // Check quote expiration
    if (transaction.quoteExpiresAt && transaction.quoteExpiresAt < new Date()) {
      await this.prisma.transaction.update({
        where: { id: transaction.id },
        data: { status: 'EXPIRED' },
      });
      throw new BadRequestException('Quote has expired. Please create a new quote.');
    }

    // Transition to AWAITING_AUTHORIZATION
    let updatedTx = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status: 'AWAITING_AUTHORIZATION',
        idempotencyKey: dto.idempotencyKey || transaction.idempotencyKey,
      },
    });

    // Transition to PROCESSING
    if (!isValidTransition('AWAITING_AUTHORIZATION', 'PROCESSING')) {
      throw new BadRequestException('Invalid state transition');
    }

    updatedTx = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: { status: 'PROCESSING' },
    });

    // Execute via provider adapter
    try {
      const result = await this.demoProvider.executeExchange({
        transactionId: transaction.id,
        sourceWallet: transaction.sourceWallet,
        destinationWallet: transaction.destinationWallet,
        sourcePhone: transaction.sourcePhone,
        destinationPhone: transaction.destinationPhone,
        sourceAmount: transaction.sourceAmount,
        destinationAmount: transaction.destinationAmount,
      });

      if (result.success) {
        // Only mark completed when provider confirms
        updatedTx = await this.prisma.transaction.update({
          where: { id: transaction.id },
          data: {
            status: 'COMPLETED',
            completedAt: new Date(),
            providerRef: result.providerReference,
          },
        });
      } else {
        updatedTx = await this.prisma.transaction.update({
          where: { id: transaction.id },
          data: {
            status: result.requiresReconciliation ? 'RECONCILIATION_REQUIRED' : 'FAILED',
            failureReason: result.errorMessage,
          },
        });
      }
    } catch (error) {
      // On provider error, mark as RECONCILIATION_REQUIRED (not FAILED)
      // because we don't know if the debit went through
      updatedTx = await this.prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: 'RECONCILIATION_REQUIRED',
          failureReason: error instanceof Error ? error.message : 'Provider communication error',
        },
      });
    }

    return this.formatTransaction(updatedTx);
  }

  /**
   * Get user's transaction history
   */
  async getTransactions(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({ where: { userId } }),
    ]);

    return {
      transactions: transactions.map(this.formatTransaction),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get single transaction detail
   */
  async getTransaction(transactionId: string, userId: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id: transactionId, userId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return this.formatTransaction(transaction);
  }

  /**
   * Cancel a transaction (only in AWAITING_AUTHORIZATION state)
   */
  async cancelTransaction(transactionId: string, userId: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id: transactionId, userId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (!isValidTransition(transaction.status as TransactionStatus, 'CANCELLED')) {
      throw new BadRequestException(
        `Cannot cancel transaction in ${transaction.status} state`,
      );
    }

    const updated = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: { status: 'CANCELLED' },
    });

    return this.formatTransaction(updated);
  }

  private formatTransaction(tx: {
    id: string;
    sourceWallet: string;
    destinationWallet: string;
    sourcePhone: string;
    destinationPhone: string;
    sourceAmount: number;
    destinationAmount: number;
    feeAmount: number;
    exchangeRate: number;
    status: string;
    quoteExpiresAt: Date | null;
    completedAt: Date | null;
    failureReason: string | null;
    providerRef: string | null;
    isDemo: boolean;
    createdAt: Date;
    updatedAt: Date;
    idempotencyKey: string;
  }) {
    return {
      id: tx.id,
      sourceWallet: tx.sourceWallet,
      destinationWallet: tx.destinationWallet,
      sourcePhone: tx.sourcePhone,
      destinationPhone: tx.destinationPhone,
      sourceAmount: tx.sourceAmount,
      destinationAmount: tx.destinationAmount,
      feeAmount: tx.feeAmount,
      exchangeRate: tx.exchangeRate,
      displaySourceAmount: (tx.sourceAmount / 100).toFixed(2),
      displayDestinationAmount: (tx.destinationAmount / 100).toFixed(2),
      displayFeeAmount: (tx.feeAmount / 100).toFixed(2),
      displayExchangeRate: (tx.exchangeRate / 10000).toFixed(4),
      status: tx.status,
      quoteExpiresAt: tx.quoteExpiresAt,
      completedAt: tx.completedAt,
      failureReason: tx.failureReason,
      providerRef: tx.providerRef,
      isDemo: tx.isDemo,
      createdAt: tx.createdAt,
      updatedAt: tx.updatedAt,
    };
  }
}
