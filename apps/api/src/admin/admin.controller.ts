import {
  Controller,
  Get,
  Patch,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { AuditService } from '../audit/audit.service';
import { TransactionStatus } from '../common/constants';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'SUPER_ADMIN')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly auditService: AuditService,
  ) {}

  // --- Dashboard ---

  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  // --- Transactions ---

  @Get('transactions')
  async getTransactions(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
    @Query('sourceWallet') sourceWallet?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.getAllTransactions({ page, limit, status, sourceWallet, search });
  }

  @Get('transactions/:id')
  async getTransaction(@Param('id') id: string) {
    return this.adminService.getTransactionDetail(id);
  }

  @Patch('transactions/:id')
  async updateTransaction(
    @Param('id') id: string,
    @Body() body: { status: TransactionStatus; reason?: string },
    @Request() req: { user: { id: string } },
  ) {
    return this.adminService.updateTransactionStatus(id, body.status, req.user.id, body.reason);
  }

  // --- Users ---

  @Get('users')
  async getUsers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('role') role?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.getAllUsers({ page, limit, role, status, search });
  }

  @Patch('users/:id')
  async updateUser(
    @Param('id') id: string,
    @Body() body: { status?: string; role?: string; name?: string },
    @Request() req: { user: { id: string } },
  ) {
    return this.adminService.updateUser(id, body, req.user.id);
  }

  // --- Rates ---

  @Get('rates')
  async getRates() {
    return this.adminService.getRates();
  }

  @Put('rates/:id')
  async updateRate(
    @Param('id') id: string,
    @Body() body: {
      rate?: number;
      feePercent?: number;
      flatFee?: number;
      minAmount?: number;
      maxAmount?: number;
      isActive?: boolean;
    },
    @Request() req: { user: { id: string } },
  ) {
    return this.adminService.updateRate(id, body, req.user.id);
  }

  // --- Support ---

  @Get('support')
  async getSupportCases(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
  ) {
    return this.adminService.getAllSupportCases({ page, limit, status });
  }

  @Patch('support/:id')
  async updateSupportCase(
    @Param('id') id: string,
    @Body() body: { status?: string; adminNotes?: string },
    @Request() req: { user: { id: string } },
  ) {
    return this.adminService.updateSupportCase(
      id,
      { ...body, resolvedBy: req.user.id },
      req.user.id,
    );
  }

  // --- Audit ---

  @Get('audit')
  async getAuditLog(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('entityType') entityType?: string,
    @Query('userId') userId?: string,
    @Query('action') action?: string,
  ) {
    return this.auditService.getAuditLog({ page, limit, entityType, userId, action });
  }

  // --- Config ---

  @Get('config')
  async getConfig() {
    return this.adminService.getConfig();
  }

  @Put('config/:key')
  async updateConfig(
    @Param('key') key: string,
    @Body() body: { value: unknown },
    @Request() req: { user: { id: string } },
  ) {
    return this.adminService.updateConfig(key, body.value, req.user.id);
  }
}
