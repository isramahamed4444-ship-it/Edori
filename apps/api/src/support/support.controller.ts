import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { SupportService } from './support.service';
import { CreateSupportCaseDto } from './support.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('support')
@UseGuards(JwtAuthGuard)
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post('cases')
  async createCase(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateSupportCaseDto,
  ) {
    return this.supportService.createCase(req.user.id, dto);
  }

  @Get('cases')
  async getUserCases(@Request() req: { user: { id: string } }) {
    return this.supportService.getUserCases(req.user.id);
  }

  @Get('cases/:id')
  async getCase(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
  ) {
    return this.supportService.getCase(id, req.user.id);
  }
}
