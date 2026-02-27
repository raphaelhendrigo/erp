import { Injectable, NotFoundException } from '@nestjs/common';
import { Parser } from 'json2csv';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { nowPlusMinutes } from '../../common/utils/format.util';
import { JobsQueueService } from '../../jobs/jobs-queue.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';

const SLA_CONFIG: Record<string, { response: number; resolve: number }> = {
  P1: { response: 15, resolve: 120 },
  P2: { response: 30, resolve: 240 },
  P3: { response: 120, resolve: 480 },
  P4: { response: 240, resolve: 1440 },
};

@Injectable()
export class TicketsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly jobsQueue: JobsQueueService,
  ) {}

  computeSla(severity: 'P1' | 'P2' | 'P3' | 'P4') {
    return SLA_CONFIG[severity];
  }

  private enrichSla(ticket: any) {
    const now = Date.now();
    const responseRemainingMin = Math.ceil((ticket.dueResponseAt.getTime() - now) / 60000);
    const resolveRemainingMin = Math.ceil((ticket.dueResolveAt.getTime() - now) / 60000);

    return {
      ...ticket,
      responseRemainingMin,
      resolveRemainingMin,
      isResponseBreached: responseRemainingMin < 0 && !ticket.firstResponseAt,
      isResolveBreached: resolveRemainingMin < 0 && !ticket.resolvedAt,
    };
  }

  async create(currentUser: any, data: CreateTicketDto, requestId?: string) {
    const now = new Date();
    const sla = this.computeSla(data.severity);
    const protocol = `SUP-${now.getFullYear()}-${Math.floor(Math.random() * 900000 + 100000)}`;

    const ticket = await this.prisma.ticket.create({
      data: {
        tenantId: currentUser.tenantId,
        protocol,
        category: data.category,
        severity: data.severity,
        description: data.description,
        createdBy: currentUser.sub,
        slaResponseMinutes: sla.response,
        slaResolveMinutes: sla.resolve,
        dueResponseAt: nowPlusMinutes(sla.response),
        dueResolveAt: nowPlusMinutes(sla.resolve),
        comments: {
          create: {
            comment: 'Chamado aberto.',
            authorId: currentUser.sub,
          },
        },
      },
      include: { comments: true },
    });

    await this.jobsQueue.add('ticket.sla-check', {
      ticketId: ticket.id,
      tenantId: currentUser.tenantId,
      dueResolveAt: ticket.dueResolveAt,
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'CREATE',
      module: 'TICKETS',
      entityId: ticket.id,
      requestId,
    });

    return this.enrichSla(ticket);
  }

  async list(tenantId: string, severity?: string, status?: string) {
    const rows = await this.prisma.ticket.findMany({
      where: {
        tenantId,
        severity: severity as any,
        status: status as any,
      },
      include: { comments: true, attachments: true },
      orderBy: { createdAt: 'desc' },
    });

    return rows.map((r: any) => this.enrichSla(r));
  }

  async findOne(tenantId: string, id: string) {
    const ticket = await this.prisma.ticket.findFirst({
      where: { tenantId, id },
      include: { comments: true, attachments: true },
    });

    if (!ticket) throw new NotFoundException('Chamado não encontrado.');
    return this.enrichSla(ticket);
  }

  async update(currentUser: any, id: string, data: UpdateTicketDto, requestId?: string) {
    const found = await this.prisma.ticket.findFirst({
      where: { tenantId: currentUser.tenantId, id },
    });
    if (!found) throw new NotFoundException('Chamado não encontrado.');

    const update: any = { status: data.status };

    if (data.status === 'EM_ANDAMENTO' && !found.firstResponseAt) {
      update.firstResponseAt = new Date();
    }

    if (data.status === 'RESOLVIDO' || data.status === 'FECHADO') {
      update.resolvedAt = new Date();
    }

    const ticket = await this.prisma.ticket.update({
      where: { id },
      data: update,
      include: { comments: true, attachments: true },
    });

    if (data.comment) {
      await this.prisma.ticketComment.create({
        data: {
          ticketId: id,
          comment: data.comment,
          authorId: currentUser.sub,
        },
      });
    }

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'UPDATE',
      module: 'TICKETS',
      entityId: id,
      requestId,
    });

    return this.findOne(currentUser.tenantId, id);
  }

  async exportCsv(tenantId: string) {
    const rows = await this.prisma.ticket.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });

    const parser = new Parser({
      fields: [
        'protocol',
        'category',
        'severity',
        'status',
        'description',
        'createdAt',
        'dueResolveAt',
      ],
    });
    return parser.parse(rows);
  }

  severityStats(tenantId: string) {
    return this.prisma.$queryRawUnsafe(
      `
      SELECT severity, count(*)::int AS total
      FROM tickets
      WHERE "tenantId" = $1
      GROUP BY severity
      ORDER BY severity
      `,
      tenantId,
    );
  }
}
