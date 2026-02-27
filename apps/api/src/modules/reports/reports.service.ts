import { Injectable } from '@nestjs/common';
import { Parser } from 'json2csv';
import PDFDocument from 'pdfkit';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async attendanceReport(tenantId: string, from?: string, to?: string, unitId?: string) {
    const rows = await this.prisma.attendance.findMany({
      where: {
        tenantId,
        unitId: unitId || undefined,
        occurredAt:
          from || to
            ? {
                gte: from ? new Date(from) : undefined,
                lte: to ? new Date(to) : undefined,
              }
            : undefined,
      },
      include: { person: true, family: true },
      orderBy: { occurredAt: 'desc' },
    });

    return rows.map((r: any) => ({
      id: r.id,
      type: r.type,
      occurredAt: r.occurredAt,
      unitId: r.unitId,
      technicianId: r.technicianId,
      person: r.person ? `${r.person.firstName} ${r.person.lastName}` : '-',
      familyCode: r.family?.code ?? '-',
      baseLegal: r.baseLegal,
    }));
  }

  async benefitReport(tenantId: string, from?: string, to?: string, unitId?: string) {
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
      include: { person: true, family: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  toCsv(rows: any[]) {
    if (!rows.length) return '';
    const parser = new Parser({ fields: Object.keys(rows[0]) });
    return parser.parse(rows);
  }

  async toPdf(title: string, rows: any[]) {
    const doc = new PDFDocument({ margin: 40 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));

    doc.fontSize(16).text(title);
    doc.moveDown();

    if (!rows.length) {
      doc.fontSize(12).text('Sem dados para o período.');
    } else {
      rows.forEach((row, index) => {
        doc.fontSize(10).text(`${index + 1}. ${JSON.stringify(row)}`);
        doc.moveDown(0.3);
      });
    }

    doc.end();

    await new Promise<void>((resolve) => doc.on('end', () => resolve()));
    return Buffer.concat(chunks);
  }
}
