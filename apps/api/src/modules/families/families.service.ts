import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateFamilyDto } from './dto/create-family.dto';
import { UpdateFamilyDto } from './dto/update-family.dto';

@Injectable()
export class FamiliesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(currentUser: any, data: CreateFamilyDto, requestId?: string) {
    const family = await this.prisma.family.create({
      data: {
        tenantId: currentUser.tenantId,
        code: data.code,
        declaredIncome: data.declaredIncome,
        vulnerabilities: data.vulnerabilities,
        notes: data.notes,
        createdBy: currentUser.sub,
        updatedBy: currentUser.sub,
        members: {
          create: data.members.map((m) => ({
            tenantId: currentUser.tenantId,
            personId: m.personId,
            kinship: m.kinship,
            isHead: m.isHead ?? false,
          })),
        },
      },
      include: {
        members: { include: { person: true } },
      },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'CREATE',
      module: 'FAMILIES',
      entityId: family.id,
      requestId,
    });

    return family;
  }

  list(tenantId: string) {
    return this.prisma.family.findMany({
      where: { tenantId },
      include: { members: { include: { person: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const family = await this.prisma.family.findFirst({
      where: { id, tenantId },
      include: { members: { include: { person: true } } },
    });
    if (!family) throw new NotFoundException('Família não encontrada.');
    return family;
  }

  async update(currentUser: any, id: string, data: UpdateFamilyDto, requestId?: string) {
    const existing = await this.prisma.family.findFirst({
      where: { id, tenantId: currentUser.tenantId },
    });
    if (!existing) throw new NotFoundException('Família não encontrada.');

    if (data.members) {
      await this.prisma.familyMember.deleteMany({ where: { familyId: id } });
    }

    const family = await this.prisma.family.update({
      where: { id },
      data: {
        code: data.code,
        declaredIncome: data.declaredIncome,
        vulnerabilities: data.vulnerabilities,
        notes: data.notes,
        updatedBy: currentUser.sub,
        members: data.members
          ? {
              create: data.members.map((m) => ({
                tenantId: currentUser.tenantId,
                personId: m.personId,
                kinship: m.kinship,
                isHead: m.isHead ?? false,
              })),
            }
          : undefined,
      },
      include: { members: { include: { person: true } } },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'UPDATE',
      module: 'FAMILIES',
      entityId: id,
      requestId,
    });

    return family;
  }

  async remove(currentUser: any, id: string, requestId?: string) {
    await this.prisma.family.delete({ where: { id } });
    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'DELETE',
      module: 'FAMILIES',
      entityId: id,
      requestId,
    });

    return { success: true };
  }
}
