import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AccessTokenPayload, RoleKey } from '@selam/shared-types';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import { AuditService } from '../common/audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { AuthTokensDto, LoginDto, RegisterDto } from './dto/auth.dto';

interface RequestContext {
  ip?: string;
  userAgent?: string;
}

/**
 * Tokens: a short lived access JWT plus an opaque refresh token.
 * Only the sha256 of a refresh token is stored, and every use rotates it. A
 * token presented after rotation means the token leaked, so the whole family
 * is revoked.
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  private get saltRounds(): number {
    return this.config.get<number>('jwt.saltRounds', 12);
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private accessTtlSeconds(): number {
    const ttl = this.config.get<string>('jwt.accessTtl', '15m');
    const match = /^(\d+)([smhd])$/.exec(ttl);
    if (!match) return 900;
    const value = Number(match[1]);
    const unit = match[2];
    const multiplier = unit === 's' ? 1 : unit === 'm' ? 60 : unit === 'h' ? 3600 : 86400;
    return value * multiplier;
  }

  private refreshTtlMs(): number {
    const ttl = this.config.get<string>('jwt.refreshTtl', '30d');
    const match = /^(\d+)([smhd])$/.exec(ttl);
    if (!match) return 30 * 86400 * 1000;
    const value = Number(match[1]);
    const unit = match[2];
    const multiplier = unit === 's' ? 1 : unit === 'm' ? 60 : unit === 'h' ? 3600 : 86400;
    return value * multiplier * 1000;
  }

  private async issueTokens(userId: string, ctx: RequestContext): Promise<AuthTokensDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { roles: { include: { role: true } }, vendor: { select: { id: true } } },
    });
    if (!user) throw new NotFoundException('User not found');

    const payload: AccessTokenPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles.map((userRole) => userRole.role.key as RoleKey),
      ...(user.vendor ? { vendorId: user.vendor.id } : {}),
    };

    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.getOrThrow<string>('jwt.accessSecret'),
      // Seconds, not a duration string: the signer's types only accept a number
      // or one of its own literal duration formats.
      expiresIn: this.accessTtlSeconds(),
    });

    const refreshToken = randomBytes(48).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + this.refreshTtlMs()),
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      },
    });

    return { accessToken, refreshToken, expiresIn: this.accessTtlSeconds() };
  }

  async register(dto: RegisterDto, ctx: RequestContext): Promise<AuthTokensDto> {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('An account with this email already exists');

    const customerRole = await this.prisma.role.findUnique({ where: { key: 'CUSTOMER' } });
    if (!customerRole) {
      throw new NotFoundException('Roles are not seeded, run npm run db:seed');
    }

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        phone: dto.phone,
        passwordHash: await bcrypt.hash(dto.password, this.saltRounds),
        status: 'PENDING_VERIFICATION',
        profile: { create: { firstName: dto.firstName, lastName: dto.lastName } },
        roles: { create: { roleId: customerRole.id } },
      },
    });

    await this.audit.record({
      actorId: user.id,
      action: 'auth.register',
      entityType: 'User',
      entityId: user.id,
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });

    // TODO(notifications): queue the verification email once the mailer is wired.
    return this.issueTokens(user.id, ctx);
  }

  async login(dto: LoginDto, ctx: RequestContext): Promise<AuthTokensDto> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });

    // Compare against a dummy hash when the user is missing, so the response
    // time does not reveal whether the email exists.
    const hash = user?.passwordHash ?? '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv';
    const valid = await bcrypt.compare(dto.password, hash);

    if (!user || !valid || user.deletedAt) throw new UnauthorizedException('Invalid credentials');
    if (user.status === 'SUSPENDED') throw new UnauthorizedException('Account suspended');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return this.issueTokens(user.id, ctx);
  }

  async refresh(token: string, ctx: RequestContext): Promise<AuthTokensDto> {
    const tokenHash = this.hashToken(token);
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });

    if (!stored) throw new UnauthorizedException('Invalid refresh token');

    if (stored.revokedAt || stored.replacedBy) {
      // A rotated token came back: treat it as theft and revoke everything.
      this.logger.warn(`Refresh token reuse detected for user ${stored.userId}`);
      await this.logoutAll(stored.userId);
      await this.audit.record({
        actorId: stored.userId,
        action: 'auth.refresh.reuse_detected',
        entityType: 'User',
        entityId: stored.userId,
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      });
      throw new UnauthorizedException('Refresh token already used');
    }

    if (stored.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const tokens = await this.issueTokens(stored.userId, ctx);
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date(), replacedBy: this.hashToken(tokens.refreshToken) },
    });
    return tokens;
  }

  async logoutAll(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /**
   * Password reset. The token is random, single use and stored hashed in
   * Setting so no extra table is needed for a short lived value.
   */
  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return; // silent, to avoid account enumeration

    const token = randomBytes(32).toString('base64url');
    await this.prisma.setting.upsert({
      where: { key: `password_reset:${this.hashToken(token)}` },
      create: {
        key: `password_reset:${this.hashToken(token)}`,
        value: { userId: user.id, expiresAt: new Date(Date.now() + 3600_000).toISOString() },
      },
      update: {
        value: { userId: user.id, expiresAt: new Date(Date.now() + 3600_000).toISOString() },
      },
    });

    // TODO(notifications): send the reset link with this token to the user.
    this.logger.log(`Password reset requested for ${email}`);
  }

  async resetPassword(token: string, password: string): Promise<void> {
    const key = `password_reset:${this.hashToken(token)}`;
    const record = await this.prisma.setting.findUnique({ where: { key } });
    if (!record) throw new UnauthorizedException('Invalid or used reset token');

    const value = record.value as { userId: string; expiresAt: string };
    if (new Date(value.expiresAt).getTime() < Date.now()) {
      await this.prisma.setting.delete({ where: { key } });
      throw new UnauthorizedException('Reset token expired');
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: value.userId },
        data: { passwordHash: await bcrypt.hash(password, this.saltRounds) },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: value.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
      this.prisma.setting.delete({ where: { key } }),
    ]);

    await this.audit.record({
      actorId: value.userId,
      action: 'auth.password.reset',
      entityType: 'User',
      entityId: value.userId,
    });
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        profile: true,
        roles: { select: { role: { select: { key: true, name: true } } } },
        vendor: { select: { id: true, businessName: true, status: true, type: true } },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return { ...user, roles: user.roles.map((r) => r.role) };
  }
}
