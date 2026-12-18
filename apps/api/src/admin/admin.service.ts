import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { isValidTransition } from '../common/utils';
import { TransactionStatus, RATE_PRECISION } from '../common/constants';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  // --- Dashboard ---

  async getDashboardStats() {
    const [
      totalUsers,
      totalTransactions,
      completedTransactions,
      failedTransactions,
      pendingTransactions,
      openCases,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      this.prisma.transaction.count(),
      this.prisma.transaction.count({ where: { status: 'COMPLETED' } }),
      this.prisma.transaction.count({ where: { status: 'FAILED' } }),
      this.prisma.transaction.count({
        where: { status: { in: ['CREATED', 'QUOTED', 'AWAITING_AUTHORIZATION', 'PROCESSING'] } },
      }),
      this.prisma.supportCase.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } }),
    ]);

    // Get volume for completed transactions
    const completedTxs = await this.prisma.transaction.findMany({
      where: { status: 'COMPLETED' },
      select: { sourceAmount: true },
    });
    const totalVolume = completedTxs.reduce((sum, tx) => sum + tx.sourceAmount, 0);

    // Recent transactions
    const recentTransactions = await this.prisma.transaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        user: { select: { name: true, phone: true } },
      },
    });

    return {
      stats: {
        totalUsers,
        totalTransactions,
        completedTransactions,
        failedTransactions,
        pendingTransactions,
        openCases,
        totalVolume,
        displayTotalVolume: (totalVolume / 100).toFixed(2),
      },
      recentTransactions: recentTransactions.map((tx) => ({
        id: tx.id,
        sourceWallet: tx.sourceWallet,
        destinationWallet: tx.destinationWallet,
        displaySourceAmount: (tx.sourceAmount / 100).toFixed(2),
        status: tx.status,
        isDemo: tx.isDemo,
        createdAt: tx.createdAt,
        userName: tx.user.name || tx.user.phone,
      })),
      demoMode: process.env.DEMO_MODE === 'true',
    };
  }

  // --- Transactions ---

  async getAllTransactions(options: {
    page?: number;
    limit?: number;
    status?: string;
    sourceWallet?: string;
    search?: string;
  }) {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (options.status) where.status = options.status;
    if (options.sourceWallet) where.sourceWallet = options.sourceWallet;
    if (options.search) {
      where.OR = [
        { sourcePhone: { contains: options.search } },
        { destinationPhone: { contains: options.search } },
        { id: { contains: options.search } },
        { providerRef: { contains: options.search } },
      ];
    }

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: { select: { name: true, phone: true } },
        },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      transactions: transactions.map((tx) => ({
        ...tx,
        displaySourceAmount: (tx.sourceAmount / 100).toFixed(2),
        displayDestinationAmount: (tx.destinationAmount / 100).toFixed(2),
        displayFeeAmount: (tx.feeAmount / 100).toFixed(2),
        displayExchangeRate: (tx.exchangeRate / RATE_PRECISION).toFixed(4),
        userName: tx.user.name || tx.user.phone,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async getTransactionDetail(id: string) {
    const tx = await this.prisma.transaction.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true } },
        auditEvents: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });

    if (!tx) throw new NotFoundException('Transaction not found');

    return {
      ...tx,
      displaySourceAmount: (tx.sourceAmount / 100).toFixed(2),
      displayDestinationAmount: (tx.destinationAmount / 100).toFixed(2),
      displayFeeAmount: (tx.feeAmount / 100).toFixed(2),
      displayExchangeRate: (tx.exchangeRate / RATE_PRECISION).toFixed(4),
      auditEvents: tx.auditEvents.map((e) => ({
        ...e,
        metadata: e.metadata ? JSON.parse(e.metadata as string) : null,
      })),
    };
  }

  async updateTransactionStatus(
    id: string,
    newStatus: TransactionStatus,
    adminId: string,
    reason?: string,
  ) {
    const tx = await this.prisma.transaction.findUnique({ where: { id } });
    if (!tx) throw new NotFoundException('Transaction not found');

    if (!isValidTransition(tx.status as TransactionStatus, newStatus)) {
      throw new BadRequestException(
        `Invalid transition: ${tx.status} → ${newStatus}`,
      );
    }

    const updated = await this.prisma.transaction.update({
      where: { id },
      data: {
        status: newStatus,
        ...(newStatus === 'COMPLETED' && { completedAt: new Date() }),
        ...(newStatus === 'FAILED' && { failureReason: reason }),
      },
    });

    await this.auditService.log({
      action: 'ADMIN_UPDATE_TRANSACTION_STATUS',
      entityType: 'transaction',
      entityId: id,
      userId: adminId,
      transactionId: id,
      metadata: {
        previousStatus: tx.status,
        newStatus,
        reason,
      },
    });

    return updated;
  }

  // --- Users ---

  async getAllUsers(options: {
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
  }) {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (options.role) where.role = options.role;
    if (options.status) where.status = options.status;
    if (options.search) {
      where.OR = [
        { phone: { contains: options.search } },
        { name: { contains: options.search } },
        { email: { contains: options.search } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          phone: true,
          name: true,
          email: true,
          role: true,
          status: true,
          preferredLang: true,
          createdAt: true,
          lastLoginAt: true,
          _count: { select: { transactions: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async updateUser(
    id: string,
    data: { status?: string; role?: string; name?: string },
    adminId: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    const updated = await this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        phone: true,
        name: true,
        email: true,
        role: true,
        status: true,
      },
    });

    await this.auditService.log({
      action: 'ADMIN_UPDATE_USER',
      entityType: 'user',
      entityId: id,
      userId: adminId,
      metadata: { changes: data },
    });

    return updated;
  }

  // --- Rates ---

  async getRates() {
    const rates = await this.prisma.exchangeRate.findMany({
      orderBy: { sourceWallet: 'asc' },
    });

    return rates.map((r) => ({
      ...r,
      displayRate: (r.rate / RATE_PRECISION).toFixed(4),
      displayFeePercent: (r.feePercent / 100).toFixed(2) + '%',
      displayFlatFee: (r.flatFee / 100).toFixed(2),
      displayMinAmount: (r.minAmount / 100).toFixed(2),
      displayMaxAmount: (r.maxAmount / 100).toFixed(2),
    }));
  }

  async updateRate(
    id: string,
    data: {
      rate?: number;
      feePercent?: number;
      flatFee?: number;
      minAmount?: number;
      maxAmount?: number;
      isActive?: boolean;
    },
    adminId: string,
  ) {
    const rate = await this.prisma.exchangeRate.findUnique({ where: { id } });
    if (!rate) throw new NotFoundException('Exchange rate not found');

    // Validate rate values
    if (data.rate !== undefined && data.rate <= 0) {
      throw new BadRequestException('Rate must be positive');
    }
    if (data.feePercent !== undefined && data.feePercent < 0) {
      throw new BadRequestException('Fee percent cannot be negative');
    }
    if (data.minAmount !== undefined && data.maxAmount !== undefined) {
      if (data.minAmount >= data.maxAmount) {
        throw new BadRequestException('Min amount must be less than max amount');
      }
    }

    const updated = await this.prisma.exchangeRate.update({
      where: { id },
      data: {
        ...data,
        updatedBy: adminId,
      },
    });

    await this.auditService.log({
      action: 'ADMIN_UPDATE_RATE',
      entityType: 'exchange_rate',
      entityId: id,
      userId: adminId,
      metadata: {
        previousValues: {
          rate: rate.rate,
          feePercent: rate.feePercent,
          flatFee: rate.flatFee,
        },
        newValues: data,
      },
    });

    return {
      ...updated,
      displayRate: (updated.rate / RATE_PRECISION).toFixed(4),
      displayFeePercent: (updated.feePercent / 100).toFixed(2) + '%',
    };
  }

  // --- Support ---

  async getAllSupportCases(options: {
    page?: number;
    limit?: number;
    status?: string;
  }) {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (options.status) where.status = options.status;

    const [cases, total] = await Promise.all([
      this.prisma.supportCase.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: { select: { name: true, phone: true } },
        },
      }),
      this.prisma.supportCase.count({ where }),
    ]);

    return {
      cases,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async updateSupportCase(
    id: string,
    data: { status?: string; adminNotes?: string; resolvedBy?: string },
    adminId: string,
  ) {
    const supportCase = await this.prisma.supportCase.findUnique({ where: { id } });
    if (!supportCase) throw new NotFoundException('Support case not found');

    const updated = await this.prisma.supportCase.update({
      where: { id },
      data,
    });

    await this.auditService.log({
      action: 'ADMIN_UPDATE_SUPPORT_CASE',
      entityType: 'support_case',
      entityId: id,
      userId: adminId,
      metadata: { changes: data },
    });

    return updated;
  }

  // --- Config ---

  async getConfig() {
    const configs = await this.prisma.adminConfig.findMany();
    return configs.map((c) => ({
      ...c,
      value: JSON.parse(c.value),
    }));
  }

  async updateConfig(key: string, value: unknown, adminId: string) {
    const config = await this.prisma.adminConfig.findUnique({ where: { key } });
    if (!config) throw new NotFoundException(`Config key '${key}' not found`);

    const updated = await this.prisma.adminConfig.update({
      where: { key },
      data: {
        value: JSON.stringify(value),
        updatedBy: adminId,
      },
    });

    await this.auditService.log({
      action: 'ADMIN_UPDATE_CONFIG',
      entityType: 'admin_config',
      entityId: key,
      userId: adminId,
      metadata: { previousValue: JSON.parse(config.value), newValue: value },
    });

    return { ...updated, value: JSON.parse(updated.value) };
  }
}
