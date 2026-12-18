import { IsString, IsInt, IsOptional, Min } from 'class-validator';

export class CreateQuoteDto {
  @IsString()
  sourceWallet!: string;

  @IsString()
  destinationWallet!: string;

  @IsString()
  sourcePhone!: string;

  @IsString()
  destinationPhone!: string;

  @IsInt()
  @Min(1)
  amount!: number; // Minor units (cents)

  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}
