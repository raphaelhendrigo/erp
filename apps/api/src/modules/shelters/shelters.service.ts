import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateShelterDto } from './dto/create-shelter.dto';

@Injectable()
export class SheltersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  list(tenantId: string) {
    return this.prisma.shelter.findMany({
      where: { tenantId },
      include: { person: true },
      orderBy: { entryDate: 'desc' },
    });
  }

  async create(currentUser: any, data: CreateShelterDto, requestId?: string) {
    const shelter = await this.prisma.shelter.create({
      data: {
        tenantId: currentUser.tenantId,
        personId: data.personId,
        institution: data.institution,
        entryDate: new Date(data.entryDate),
        exitDate: data.exitDate ? new Date(data.exitDate) : null,
        reason: data.reason,
        situation: data.situation,
      },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'CREATE',
      module: 'SHELTERS',
      entityId: shelter.id,
      requestId,
    });

    return shelter;
  }
}
