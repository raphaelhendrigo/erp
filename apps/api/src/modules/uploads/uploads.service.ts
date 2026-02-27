import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async uploadPersonDocument(currentUser: any, personId: string, file: Express.Multer.File, requestId?: string) {
    const person = await this.prisma.person.findFirst({
      where: { id: personId, tenantId: currentUser.tenantId },
    });
    if (!person) throw new NotFoundException('Pessoa não encontrada.');

    const doc = await this.prisma.document.create({
      data: {
        tenantId: currentUser.tenantId,
        personId,
        filename: file.originalname,
        path: file.path,
        mimeType: file.mimetype,
        size: file.size,
        uploadedBy: currentUser.sub,
      },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'UPLOAD',
      module: 'DOCUMENTS',
      entityId: doc.id,
      requestId,
    });

    return doc;
  }

  async uploadTicketAttachment(currentUser: any, ticketId: string, file: Express.Multer.File, requestId?: string) {
    const ticket = await this.prisma.ticket.findFirst({
      where: { id: ticketId, tenantId: currentUser.tenantId },
    });
    if (!ticket) throw new NotFoundException('Chamado não encontrado.');

    const attachment = await this.prisma.ticketAttachment.create({
      data: {
        ticketId,
        filename: file.originalname,
        path: file.path,
        mimeType: file.mimetype,
        size: file.size,
      },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'UPLOAD',
      module: 'TICKET_ATTACHMENTS',
      entityId: attachment.id,
      requestId,
    });

    return attachment;
  }
}
