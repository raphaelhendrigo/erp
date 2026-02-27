import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateBenefitDto } from './dto/create-benefit.dto';
import { UpdateBenefitStatusDto } from './dto/update-benefit-status.dto';

@Injectable()
export class BenefitsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(currentUser: any, data: CreateBenefitDto, requestId?: string) {
    const benefit = await this.prisma.benefit.create({
      data: {
        tenantId: currentUser.tenantId,
        personId: data.personId,
        familyId: data.familyId,
        unitId: data.unitId,
        status: data.status,
        reason: data.reason,
        amount: data.amount,
        requestedAt: new Date(data.requestedAt),
        decidedAt: data.decidedAt ? new Date(data.decidedAt) : null,
        baseLegal: data.baseLegal,
        events: {
          create: {
            eventType: 'CRIACAO',
            note: `Solicitação criada com status ${data.status}`,
          },
        },
      },
      include: { events: true, person: true, family: true },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'CREATE',
      module: 'BENEFITS',
      entityId: benefit.id,
      requestId,
    });

    return benefit;
  }

  list(tenantId: string, from?: string, to?: string, unitId?: string) {
    return this.prisma.benefit.findMany({
      where: {
        tenantId,
        unitId: unitId || undefined,
        requestedAt:
          from || to
            ? {
                gte: from ? new Date(from) : undefined,
                lte: to ? new Date(to) : undefined,
              }
            : undefined,
      },
      include: { events: true, person: true, family: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(currentUser: any, id: string, data: UpdateBenefitStatusDto, requestId?: string) {
    const found = await this.prisma.benefit.findFirst({ where: { id, tenantId: currentUser.tenantId } });
    if (!found) throw new NotFoundException('Benefício não encontrado.');

    const benefit = await this.prisma.benefit.update({
      where: { id },
      data: {
        status: data.status,
        decidedAt: data.status === 'DEFERIDO' || data.status === 'INDEFERIDO' ? new Date() : null,
        events: {
          create: {
            eventType: 'STATUS',
            note: data.note ?? `Status alterado para ${data.status}`,
          },
        },
      },
      include: { events: true },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'UPDATE_STATUS',
      module: 'BENEFITS',
      entityId: id,
      requestId,
    });

    return benefit;
  }

  summaryByMonth(tenantId: string) {
    return this.prisma.$queryRawUnsafe(
      `
      SELECT to_char(date_trunc('month', "requestedAt"), 'YYYY-MM') AS month,
             count(*)::int as total,
             sum(CASE WHEN status = 'DEFERIDO' THEN 1 ELSE 0 END)::int as granted
      FROM benefits
      WHERE "tenantId" = $1
      GROUP BY 1
      ORDER BY 1
      `,
      tenantId,
    );
  }
}
