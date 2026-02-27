import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketsService } from './tickets.service';

@ApiTags('tickets')
@ApiBearerAuth()
@Controller({ path: 'tickets', version: '1' })
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get()
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  list(@CurrentUser() user: any, @Query('severity') severity?: string, @Query('status') status?: string) {
    return this.ticketsService.list(user.tenantId, severity, status);
  }

  @Get('severity-stats')
  @Roles('ADMIN', 'GESTOR', 'LEITURA')
  stats(@CurrentUser() user: any) {
    return this.ticketsService.severityStats(user.tenantId);
  }

  @Get('export.csv')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename=tickets.csv')
  @Roles('ADMIN', 'GESTOR')
  async exportCsv(@CurrentUser() user: any) {
    return this.ticketsService.exportCsv(user.tenantId);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  find(@CurrentUser() user: any, @Param('id') id: string) {
    return this.ticketsService.findOne(user.tenantId, id);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  create(@CurrentUser() user: any, @Body() data: CreateTicketDto, @Req() req: any) {
    return this.ticketsService.create(user, data, req.requestId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() data: UpdateTicketDto,
    @Req() req: any,
  ) {
    return this.ticketsService.update(user, id, data, req.requestId);
  }
}
