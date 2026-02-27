import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@ApiBearerAuth()
@Controller({ path: 'reports', version: '1' })
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('attendances')
  @Roles('ADMIN', 'GESTOR', 'LEITURA')
  listAttendances(
    @CurrentUser() user: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('unitId') unitId?: string,
  ) {
    return this.reportsService.attendanceReport(user.tenantId, from, to, unitId);
  }

  @Get('attendances.csv')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename=relatorio-atendimentos.csv')
  @Roles('ADMIN', 'GESTOR', 'LEITURA')
  async exportAttendancesCsv(
    @CurrentUser() user: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('unitId') unitId?: string,
  ) {
    const rows = await this.reportsService.attendanceReport(user.tenantId, from, to, unitId);
    return this.reportsService.toCsv(rows);
  }

  @Get('attendances.pdf')
  @Header('Content-Type', 'application/pdf')
  @Roles('ADMIN', 'GESTOR', 'LEITURA')
  async exportAttendancesPdf(
    @CurrentUser() user: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('unitId') unitId?: string,
  ) {
    const rows = await this.reportsService.attendanceReport(user.tenantId, from, to, unitId);
    return this.reportsService.toPdf('Relatório de Atendimentos', rows);
  }

  @Get('benefits')
  @Roles('ADMIN', 'GESTOR', 'LEITURA')
  listBenefits(
    @CurrentUser() user: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('unitId') unitId?: string,
  ) {
    return this.reportsService.benefitReport(user.tenantId, from, to, unitId);
  }
}
