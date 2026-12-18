import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { ExecuteTransactionDto, TransactionQueryDto } from './transactions.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  async executeTransaction(
    @Request() req: { user: { id: string } },
    @Body() dto: ExecuteTransactionDto,
  ) {
    return this.transactionsService.executeTransaction(req.user.id, dto);
  }

  @Get()
  async getTransactions(
    @Request() req: { user: { id: string } },
    @Query() query: TransactionQueryDto,
  ) {
    return this.transactionsService.getTransactions(
      req.user.id,
      query.page || 1,
      query.limit || 20,
    );
  }

  @Get(':id')
  async getTransaction(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
  ) {
    return this.transactionsService.getTransaction(id, req.user.id);
  }

  @Patch(':id/cancel')
  async cancelTransaction(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
  ) {
    return this.transactionsService.cancelTransaction(id, req.user.id);
  }
}
