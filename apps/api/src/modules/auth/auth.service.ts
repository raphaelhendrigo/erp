import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { LoginDto } from './dto/login.dto';
import { RequestResetDto } from './dto/request-reset.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { RefreshDto } from './dto/refresh.dto';
import { CryptoUtil } from '../../common/utils/crypto.util';

type AuthUser = {
  sub: string;
  email: string;
  tenantId: string;
  roles: string[];
};

@Injectable()
export class AuthService {
  private readonly refreshTtlMs = 7 * 24 * 60 * 60 * 1000;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly auditService: AuditService,
  ) {}

  private async getUserRoles(userId: string) {
    const rows = await this.prisma.userRole.findMany({
      where: { userId },
      include: { role: true },
    });
    return rows.map((r: { role: { name: string } }) => r.role.name);
  }

  private async signTokens(payload: AuthUser) {
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: process.env.JWT_ACCESS_TTL ?? '15m',
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: process.env.JWT_REFRESH_TTL ?? '7d',
    });

    return { accessToken, refreshToken };
  }

  async login(data: LoginDto, requestId?: string) {
    const user = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const valid = await argon2.verify(user.passwordHash, data.password);
    if (!valid) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const roles = await this.getUserRoles(user.id);
    const payload: AuthUser = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
      roles,
    };

    const tokens = await this.signTokens(payload);
    const refreshHash = CryptoUtil.hashDeterministic(tokens.refreshToken);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refreshHash,
        expiresAt: new Date(Date.now() + this.refreshTtlMs),
      },
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await this.auditService.log({
      tenantId: user.tenantId,
      userId: user.id,
      action: 'LOGIN',
      module: 'AUTH',
      requestId,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        tenantId: user.tenantId,
        roles,
      },
      ...tokens,
    };
  }

  async refresh(data: RefreshDto) {
    let decoded: AuthUser;
    try {
      decoded = await this.jwtService.verifyAsync<AuthUser>(data.refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido.');
    }

    const refreshHash = CryptoUtil.hashDeterministic(data.refreshToken);
    const found = await this.prisma.refreshToken.findFirst({
      where: {
        userId: decoded.sub,
        tokenHash: refreshHash,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    if (!found) {
      throw new UnauthorizedException('Sessão expirada.');
    }

    const roles = decoded.roles;
    const tokens = await this.signTokens(decoded);
    await this.prisma.refreshToken.update({
      where: { id: found.id },
      data: { revokedAt: new Date() },
    });

    await this.prisma.refreshToken.create({
      data: {
        userId: decoded.sub,
        tokenHash: CryptoUtil.hashDeterministic(tokens.refreshToken),
        expiresAt: new Date(Date.now() + this.refreshTtlMs),
      },
    });

    return { ...tokens, roles };
  }

  async logout(userId: string, refreshToken?: string, requestId?: string) {
    if (refreshToken) {
      await this.prisma.refreshToken.updateMany({
        where: {
          userId,
          tokenHash: CryptoUtil.hashDeterministic(refreshToken),
          revokedAt: null,
        },
        data: { revokedAt: new Date() },
      });
    } else {
      await this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user) {
      await this.auditService.log({
        tenantId: user.tenantId,
        userId,
        action: 'LOGOUT',
        module: 'AUTH',
        requestId,
      });
    }

    return { success: true };
  }

  async requestPasswordReset(data: RequestResetDto) {
    const user = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (!user) {
      return { message: 'Se o e-mail existir, uma instrução será gerada.' };
    }

    const rawToken = randomBytes(20).toString('hex');
    const tokenHash = CryptoUtil.hashDeterministic(rawToken);

    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 30 * 60000),
      },
    });

    await this.auditService.log({
      tenantId: user.tenantId,
      userId: user.id,
      action: 'PASSWORD_RESET_REQUEST',
      module: 'AUTH',
    });

    return {
      message: 'Token de reset gerado (PoC sem envio de email).',
      resetToken: rawToken,
    };
  }

  async resetPassword(data: ResetPasswordDto) {
    const tokenHash = CryptoUtil.hashDeterministic(data.token);
    const token = await this.prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: { user: true },
    });

    if (!token) {
      throw new BadRequestException('Token inválido ou expirado.');
    }

    const hash = await argon2.hash(data.newPassword, { type: argon2.argon2id });

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: token.userId },
        data: { passwordHash: hash },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: token.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: token.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    await this.auditService.log({
      tenantId: token.user.tenantId,
      userId: token.userId,
      action: 'PASSWORD_RESET_DONE',
      module: 'AUTH',
    });

    return { success: true };
  }

  async changePassword(userId: string, data: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    const valid = await argon2.verify(user.passwordHash, data.currentPassword);
    if (!valid) {
      throw new BadRequestException('Senha atual inválida.');
    }

    const hash = await argon2.hash(data.newPassword, { type: argon2.argon2id });
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hash },
    });

    await this.auditService.log({
      tenantId: user.tenantId,
      userId,
      action: 'PASSWORD_CHANGED',
      module: 'AUTH',
    });

    return { success: true };
  }
}
