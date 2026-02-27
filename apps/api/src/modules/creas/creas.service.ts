import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateCreasCaseDto } from './dto/create-case.dto';
import { AddCaseUpdateDto } from './dto/add-case-update.dto';

@Injectable()
export class CreasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(currentUser: any, data: CreateCreasCaseDto, requestId?: string) {
    const item = await this.prisma.creasCase.create({
      data: {
        tenantId: currentUser.tenantId,
        personId: data.personId,
        familyId: data.familyId,
        nature: data.nature,
        riskLevel: data.riskLevel,
        measures: data.measures,
        status: data.status,
        openedAt: new Date(data.openedAt),
      },
      include: { updates: true, person: true, family: true },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'CREATE',
      module: 'CREAS',
      entityId: item.id,
      requestId,
    });

    return item;
  }

  list(tenantId: string) {
    return this.prisma.creasCase.findMany({
      where: { tenantId },
      include: { updates: true, person: true, family: true },
      orderBy: { openedAt: 'desc' },
    });
  }

  async addUpdate(currentUser: any, caseId: string, data: AddCaseUpdateDto, requestId?: string) {
    const found = await this.prisma.creasCase.findFirst({
      where: { id: caseId, tenantId: currentUser.tenantId },
    });
    if (!found) throw new NotFoundException('Caso não encontrado.');

    const update = await this.prisma.caseUpdate.create({
      data: {
        caseId,
        note: data.note,
        nextStep: data.nextStep,
        createdBy: currentUser.sub,
      },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'UPDATE',
      module: 'CREAS',
      entityId: caseId,
      requestId,
    });

    return update;
  }
}
