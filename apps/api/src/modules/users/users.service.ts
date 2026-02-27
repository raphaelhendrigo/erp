import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(currentUser: any, data: CreateUserDto, requestId?: string) {
    const exists = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (exists) {
      throw new BadRequestException('Email já cadastrado.');
    }

    const hash = await argon2.hash(data.password, { type: argon2.argon2id });

    const user = await this.prisma.user.create({
      data: {
        tenantId: currentUser.tenantId,
        unitId: data.unitId,
        name: data.name,
        email: data.email,
        passwordHash: hash,
      },
    });

    await this.prisma.userRole.deleteMany({ where: { userId: user.id } });
    for (const roleName of data.roles) {
      const role = await this.prisma.role.findUnique({ where: { name: roleName as any } });
      if (!role) continue;
      await this.prisma.userRole.create({ data: { userId: user.id, roleId: role.id } });
    }

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'CREATE',
      module: 'USERS',
      entityId: user.id,
      requestId,
    });

    return this.findById(currentUser.tenantId, user.id);
  }

  async list(tenantId: string) {
    const users = await this.prisma.user.findMany({
      where: { tenantId },
      include: { roles: { include: { role: true } }, unit: true },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      isActive: u.isActive,
      unit: u.unit,
      roles: u.roles.map((r: { role: { name: string } }) => r.role.name),
      createdAt: u.createdAt,
    }));
  }

  async findById(tenantId: string, id: string) {
    const user = await this.prisma.user.findFirst({
      where: { tenantId, id },
      include: { roles: { include: { role: true } }, unit: true },
    });
    if (!user) throw new NotFoundException('Usuário não encontrado.');

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      isActive: user.isActive,
      unit: user.unit,
      roles: user.roles.map((r: { role: { name: string } }) => r.role.name),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async update(currentUser: any, id: string, data: UpdateUserDto, requestId?: string) {
    const existing = await this.prisma.user.findFirst({
      where: { id, tenantId: currentUser.tenantId },
    });
    if (!existing) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const updateData: any = {
      name: data.name,
      isActive: data.isActive,
      unitId: data.unitId,
    };

    if (data.password) {
      updateData.passwordHash = await argon2.hash(data.password, { type: argon2.argon2id });
    }

    await this.prisma.user.update({ where: { id }, data: updateData });

    if (data.roles) {
      await this.prisma.userRole.deleteMany({ where: { userId: id } });
      for (const roleName of data.roles) {
        const role = await this.prisma.role.findUnique({ where: { name: roleName as any } });
        if (!role) continue;
        await this.prisma.userRole.create({ data: { userId: id, roleId: role.id } });
      }
    }

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'UPDATE',
      module: 'USERS',
      entityId: id,
      requestId,
    });

    return this.findById(currentUser.tenantId, id);
  }

  async remove(currentUser: any, id: string, requestId?: string) {
    const existing = await this.prisma.user.findFirst({
      where: { id, tenantId: currentUser.tenantId },
    });
    if (!existing) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    await this.prisma.userRole.deleteMany({ where: { userId: id } });
    await this.prisma.user.delete({ where: { id } });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'DELETE',
      module: 'USERS',
      entityId: id,
      requestId,
    });

    return { success: true };
  }

  permissions() {
    return this.prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { action: 'asc' }] });
  }
}
