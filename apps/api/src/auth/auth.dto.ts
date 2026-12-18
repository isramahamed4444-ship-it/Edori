import { IsString, IsOptional, IsEmail, MinLength, IsIn } from 'class-validator';

export class RegisterDto {
  @IsString()
  phone!: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  @IsIn(['so', 'en'])
  preferredLang?: string;
}

export class LoginDto {
  @IsString()
  phone!: string;
}

export class VerifyOtpDto {
  @IsString()
  phone!: string;

  @IsString()
  code!: string;

  @IsOptional()
  @IsString()
  @IsIn(['LOGIN', 'REGISTRATION', 'TRANSACTION'])
  purpose?: string;
}

export class AdminLoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

export class RefreshTokenDto {
  @IsString()
  refreshToken!: string;
}
