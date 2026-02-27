import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async kpis(tenantId: string) {
    const [attendancesByMonth, benefitsByMonth, ticketsBySeverity] = await Promise.all([
      this.prisma.$queryRawUnsafe(
        `
        SELECT to_char(date_trunc('month', "occurredAt"), 'YYYY-MM') as month,
               count(*)::int as total
        FROM attendances
        WHERE "tenantId" = $1
        GROUP BY 1
        ORDER BY 1
        `,
        tenantId,
      ),
      this.prisma.$queryRawUnsafe(
        `
        SELECT to_char(date_trunc('month', "requestedAt"), 'YYYY-MM') as month,
               sum(CASE WHEN status = 'DEFERIDO' THEN 1 ELSE 0 END)::int as granted,
               count(*)::int as total
        FROM benefits
        WHERE "tenantId" = $1
        GROUP BY 1
        ORDER BY 1
        `,
        tenantId,
      ),
      this.prisma.$queryRawUnsafe(
        `
        SELECT severity, count(*)::int as total
        FROM tickets
        WHERE "tenantId" = $1
        GROUP BY severity
        ORDER BY severity
        `,
        tenantId,
      ),
    ]);

    return {
      attendancesByMonth,
      benefitsByMonth,
      ticketsBySeverity,
    };
  }
}
