import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { OTP_EXPIRATION_SECONDS } from '../common/constants';
import { isValidSomalilandPhone } from '../common/utils';
import { RegisterDto, VerifyOtpDto, LoginDto, AdminLoginDto, RefreshTokenDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Register a new customer account with phone number
   */
  async register(dto: RegisterDto) {
    if (!isValidSomalilandPhone(dto.phone)) {
      throw new BadRequestException('Invalid Somaliland phone number. Use format: +252XXXXXXXXX');
    }

    const existing = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (existing) {
      throw new ConflictException('Phone number already registered');
    }

    const user = await this.prisma.user.create({
      data: {
        id: uuidv4(),
        phone: dto.phone,
        name: dto.name,
        role: 'CUSTOMER',
        status: 'PENDING_VERIFICATION',
        preferredLang: dto.preferredLang || 'so',
      },
    });

    // Generate and store OTP
    const otpCode = this.generateOtp();
    await this.storeOtp(user.id, otpCode, 'REGISTRATION');

    // In demo mode, log OTP to console
    if (process.env.DEMO_MODE === 'true') {
      console.log(`📱 [DEMO] OTP for ${dto.phone}: ${otpCode}`);
    }

    return {
      message: 'Registration successful. Please verify your phone number.',
      userId: user.id,
      // In demo mode, include OTP in response for testing
      ...(process.env.DEMO_MODE === 'true' && { demoOtp: otpCode }),
    };
  }

  /**
   * Verify OTP code for registration or login
   */
  async verifyOtp(dto: VerifyOtpDto) {
    const user = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (!user) {
      throw new UnauthorizedException('Invalid phone number');
    }

    const isValid = await this.validateOtp(user.id, dto.code, dto.purpose || 'LOGIN');
    if (!isValid) {
      throw new UnauthorizedException('Invalid or expired OTP code');
    }

    // If registration verification, activate account
    if (dto.purpose === 'REGISTRATION' && user.status === 'PENDING_VERIFICATION') {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { status: 'ACTIVE' },
      });
    }

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.phone, user.role);

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      message: 'Verification successful',
      ...tokens,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        role: user.role,
        preferredLang: user.preferredLang,
      },
    };
  }

  /**
   * Request OTP for login (existing user)
   */
  async login(dto: LoginDto) {
    if (!isValidSomalilandPhone(dto.phone)) {
      throw new BadRequestException('Invalid Somaliland phone number');
    }

    const user = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (!user) {
      throw new UnauthorizedException('Phone number not registered');
    }

    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedException('Account suspended. Contact support.');
    }

    const otpCode = this.generateOtp();
    await this.storeOtp(user.id, otpCode, 'LOGIN');

    if (process.env.DEMO_MODE === 'true') {
      console.log(`📱 [DEMO] OTP for ${dto.phone}: ${otpCode}`);
    }

    return {
      message: 'OTP sent to your phone number',
      ...(process.env.DEMO_MODE === 'true' && { demoOtp: otpCode }),
    };
  }

  /**
   * Admin login with email/password
   */
  async adminLogin(dto: AdminLoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: dto.email,
        role: { in: ['ADMIN', 'SUPER_ADMIN'] },
      },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedException('Account suspended');
    }

    const tokens = await this.generateTokens(user.id, user.phone, user.role);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      message: 'Admin login successful',
      ...tokens,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  /**
   * Refresh access token
   */
  async refreshToken(dto: RefreshTokenDto) {
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: dto.refreshToken },
      include: { user: true },
    });

    if (!storedToken || storedToken.revoked || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Revoke old refresh token
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revoked: true },
    });

    // Generate new tokens
    const tokens = await this.generateTokens(
      storedToken.user.id,
      storedToken.user.phone,
      storedToken.user.role,
    );

    return {
      message: 'Token refreshed',
      ...tokens,
    };
  }

  /**
   * Logout — revoke refresh token
   */
  async logout(refreshToken: string) {
    await this.prisma.refreshToken.updateMany({
      where: { token: refreshToken },
      data: { revoked: true },
    });
    return { message: 'Logged out successfully' };
  }

  // --- Private helpers ---

  private generateOtp(): string {
    if (process.env.DEMO_MODE === 'true' && process.env.DEMO_OTP) {
      return process.env.DEMO_OTP;
    }
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private async storeOtp(userId: string, code: string, purpose: string) {
    // Invalidate existing OTPs for this user/purpose
    await this.prisma.otpCode.updateMany({
      where: { userId, purpose, used: false },
      data: { used: true },
    });

    await this.prisma.otpCode.create({
      data: {
        id: uuidv4(),
        userId,
        code,
        purpose,
        expiresAt: new Date(Date.now() + OTP_EXPIRATION_SECONDS * 1000),
      },
    });
  }

  private async validateOtp(userId: string, code: string, purpose: string): Promise<boolean> {
    // In demo mode, accept the demo OTP
    if (process.env.DEMO_MODE === 'true' && code === process.env.DEMO_OTP) {
      return true;
    }

    const otpRecord = await this.prisma.otpCode.findFirst({
      where: {
        userId,
        code,
        purpose,
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) return false;

    // Mark as used
    await this.prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { used: true },
    });

    return true;
  }

  private async generateTokens(userId: string, phone: string, role: string) {
    const payload = { sub: userId, phone, role };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = uuidv4();
    const refreshExpiresMs = 7 * 24 * 60 * 60 * 1000; // 7 days

    await this.prisma.refreshToken.create({
      data: {
        id: uuidv4(),
        userId,
        token: refreshToken,
        expiresAt: new Date(Date.now() + refreshExpiresMs),
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: process.env.JWT_EXPIRATION || '15m',
    };
  }
}
