import { Injectable, NotFoundException } from '@nestjs/common';
import archiver from 'archiver';
import { PassThrough } from 'stream';
import { PrismaService } from '../../prisma/prisma.service';
import { PersonsService } from '../persons/persons.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class LgpdService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly personsService: PersonsService,
    private readonly auditService: AuditService,
  ) {}

  async exportPersonData(currentUser: any, personId: string, requestId?: string) {
    const person = await this.prisma.person.findFirst({
      where: { id: personId, tenantId: currentUser.tenantId },
    });
    if (!person) throw new NotFoundException('Pessoa não encontrada.');

    const payload = {
      person: await this.personsService.findOne(currentUser.tenantId, personId),
      familyLinks: await this.prisma.familyMember.findMany({
        where: { personId, tenantId: currentUser.tenantId },
        include: { family: true },
      }),
      attendances: await this.prisma.attendance.findMany({
        where: { personId, tenantId: currentUser.tenantId },
      }),
      benefits: await this.prisma.benefit.findMany({
        where: { personId, tenantId: currentUser.tenantId },
      }),
      shelters: await this.prisma.shelter.findMany({
        where: { personId, tenantId: currentUser.tenantId },
      }),
      creasCases: await this.prisma.creasCase.findMany({
        where: { personId, tenantId: currentUser.tenantId },
        include: { updates: true },
      }),
      generatedAt: new Date().toISOString(),
      legalBasis: 'Política pública',
    };

    const zipBuffer = await this.zipJson(`titular-${personId}.json`, payload);

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'EXPORT_DATA_SUBJECT',
      module: 'LGPD',
      entityId: personId,
      requestId,
    });

    return zipBuffer;
  }

  anonymize(currentUser: any, personId: string, requestId?: string) {
    return this.personsService.anonymize(currentUser, personId, requestId);
  }

  private zipJson(filename: string, data: unknown): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const output = new PassThrough();
      const archive = archiver('zip', { zlib: { level: 9 } });
      const chunks: Buffer[] = [];

      output.on('data', (chunk) => chunks.push(chunk));
      output.on('end', () => resolve(Buffer.concat(chunks)));
      output.on('error', reject);

      archive.on('error', reject);
      archive.pipe(output);
      archive.append(JSON.stringify(data, null, 2), { name: filename });
      archive.finalize();
    });
  }
}
