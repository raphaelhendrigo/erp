import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';

@Injectable()
export class AttendancesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(currentUser: any, data: CreateAttendanceDto, requestId?: string) {
    const attendance = await this.prisma.attendance.create({
      data: {
        tenantId: currentUser.tenantId,
        personId: data.personId,
        familyId: data.familyId,
        unitId: data.unitId,
        technicianId: data.technicianId,
        type: data.type,
        summary: data.summary,
        occurredAt: new Date(data.occurredAt),
        baseLegal: data.baseLegal,
        createdBy: currentUser.sub,
        updatedBy: currentUser.sub,
      },
    });

    if (data.referral) {
      await this.prisma.referral.create({
        data: {
          tenantId: currentUser.tenantId,
          attendanceId: attendance.id,
          personId: data.personId,
          familyId: data.familyId,
          description: data.referral,
          destination: 'Serviço Referenciado',
          status: 'PENDENTE',
        },
      });
    }

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'CREATE',
      module: 'ATTENDANCES',
      entityId: attendance.id,
      requestId,
    });

    return this.findOne(currentUser.tenantId, attendance.id);
  }

  async list(tenantId: string, from?: string, to?: string, unitId?: string, technicianId?: string) {
    return this.prisma.attendance.findMany({
      where: {
        tenantId,
        unitId: unitId || undefined,
        technicianId: technicianId || undefined,
        occurredAt:
          from || to
            ? {
                gte: from ? new Date(from) : undefined,
                lte: to ? new Date(to) : undefined,
              }
            : undefined,
      },
      include: {
        person: true,
        family: true,
        referrals: true,
      },
      orderBy: { occurredAt: 'desc' },
    });
  }

  async schedule(tenantId: string, day?: string, weekStart?: string) {
    if (day) {
      const start = new Date(day);
      start.setHours(0, 0, 0, 0);
      const end = new Date(day);
      end.setHours(23, 59, 59, 999);
      return this.list(tenantId, start.toISOString(), end.toISOString());
    }

    if (weekStart) {
      const start = new Date(weekStart);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
      return this.list(tenantId, start.toISOString(), end.toISOString());
    }

    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 3);
    const end = new Date(now);
    end.setDate(now.getDate() + 3);
    return this.list(tenantId, start.toISOString(), end.toISOString());
  }

  async findOne(tenantId: string, id: string) {
    const attendance = await this.prisma.attendance.findFirst({
      where: { id, tenantId },
      include: { person: true, family: true, referrals: true },
    });
    if (!attendance) throw new NotFoundException('Atendimento não encontrado.');
    return attendance;
  }

  async update(currentUser: any, id: string, data: UpdateAttendanceDto, requestId?: string) {
    const found = await this.prisma.attendance.findFirst({
      where: { id, tenantId: currentUser.tenantId },
    });
    if (!found) throw new NotFoundException('Atendimento não encontrado.');

    const attendance = await this.prisma.attendance.update({
      where: { id },
      data: {
        personId: data.personId,
        familyId: data.familyId,
        unitId: data.unitId,
        technicianId: data.technicianId,
        type: data.type,
        summary: data.summary,
        occurredAt: data.occurredAt ? new Date(data.occurredAt) : undefined,
        baseLegal: data.baseLegal,
        updatedBy: currentUser.sub,
      },
    });

    if (data.referral) {
      await this.prisma.referral.create({
        data: {
          tenantId: currentUser.tenantId,
          attendanceId: id,
          personId: data.personId ?? found.personId,
          familyId: data.familyId ?? found.familyId,
          description: data.referral,
          destination: 'Serviço Referenciado',
          status: 'PENDENTE',
        },
      });
    }

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'UPDATE',
      module: 'ATTENDANCES',
      entityId: id,
      requestId,
    });

    return attendance;
  }

  async remove(currentUser: any, id: string, requestId?: string) {
    await this.prisma.attendance.delete({ where: { id } });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'DELETE',
      module: 'ATTENDANCES',
      entityId: id,
      requestId,
    });

    return { success: true };
  }
}
