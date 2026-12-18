import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupportCaseDto } from './support.dto';

@Injectable()
export class SupportService {
  constructor(private readonly prisma: PrismaService) {}

  async createCase(userId: string, dto: CreateSupportCaseDto) {
    return this.prisma.supportCase.create({
      data: {
        id: uuidv4(),
        userId,
        subject: dto.subject,
        description: dto.description,
        priority: dto.priority || 'MEDIUM',
      },
    });
  }

  async getUserCases(userId: string) {
    return this.prisma.supportCase.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCase(caseId: string, userId: string) {
    const supportCase = await this.prisma.supportCase.findFirst({
      where: { id: caseId, userId },
    });
    if (!supportCase) {
      throw new NotFoundException('Support case not found');
    }
    return supportCase;
  }
}
