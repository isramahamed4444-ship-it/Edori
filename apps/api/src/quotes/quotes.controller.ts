import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { QuotesService } from './quotes.service';
import { CreateQuoteDto } from './quotes.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('quotes')
@UseGuards(JwtAuthGuard)
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Get('rates')
  async getRates() {
    return this.quotesService.getRates();
  }

  @Post()
  async createQuote(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateQuoteDto,
  ) {
    return this.quotesService.createQuote(req.user.id, dto);
  }

  @Get(':id')
  async getQuote(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
  ) {
    return this.quotesService.getQuote(id, req.user.id);
  }
}
