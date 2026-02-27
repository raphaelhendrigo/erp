import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

type AuditInput = {
  tenantId: string;
  userId?: string;
  action: string;
  module: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  requestId?: string;
};

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(input: AuditInput) {
    await this.prisma.auditLog.create({
      data: {
        tenantId: input.tenantId,
        userId: input.userId,
        action: input.action,
        module: input.module,
        entityId: input.entityId,
        metadata: input.metadata as Prisma.InputJsonValue | undefined,
        requestId: input.requestId,
      },
    });
  }

  async list(tenantId: string, module?: string) {
    return this.prisma.auditLog.findMany({
      where: {
        tenantId,
        module: module || undefined,
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }
}
