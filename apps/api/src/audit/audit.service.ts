import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditLogEntry {
  action: string;
  entityType: string;
  entityId: string;
  userId?: string | null;
  transactionId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(entry: AuditLogEntry) {
    try {
      await this.prisma.auditEvent.create({
        data: {
          id: uuidv4(),
          action: entry.action,
          entityType: entry.entityType,
          entityId: entry.entityId,
          userId: entry.userId || undefined,
          transactionId: entry.transactionId,
          metadata: entry.metadata ? JSON.stringify(entry.metadata) : null,
          ipAddress: entry.ipAddress,
        },
      });
    } catch (error) {
      // Audit logging should never crash the application
      console.error('Failed to write audit log:', error);
    }
  }

  async getAuditLog(options: {
    page?: number;
    limit?: number;
    entityType?: string;
    userId?: string;
    action?: string;
  }) {
    const page = options.page || 1;
    const limit = options.limit || 50;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (options.entityType) where.entityType = options.entityType;
    if (options.userId) where.userId = options.userId;
    if (options.action) where.action = { contains: options.action };

    const [events, total] = await Promise.all([
      this.prisma.auditEvent.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: {
            select: { name: true, phone: true, email: true, role: true },
          },
        },
      }),
      this.prisma.auditEvent.count({ where }),
    ]);

    return {
      events: events.map((e) => ({
        ...e,
        metadata: e.metadata ? JSON.parse(e.metadata as string) : null,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }
}
