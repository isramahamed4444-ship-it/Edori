import { IsString, IsOptional, IsInt, Min } from 'class-validator';

export class ExecuteTransactionDto {
  @IsString()
  quoteId!: string;

  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}

export class TransactionQueryDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;
}
