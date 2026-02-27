import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { AttendancesService } from './attendances.service';

@ApiTags('attendances')
@ApiBearerAuth()
@Controller({ path: 'attendances', version: '1' })
export class AttendancesController {
  constructor(private readonly attendancesService: AttendancesService) {}

  @Get()
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  list(
    @CurrentUser() user: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('unitId') unitId?: string,
    @Query('technicianId') technicianId?: string,
  ) {
    return this.attendancesService.list(user.tenantId, from, to, unitId, technicianId);
  }

  @Get('schedule')
  @ApiQuery({ name: 'day', required: false })
  @ApiQuery({ name: 'weekStart', required: false })
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  schedule(@CurrentUser() user: any, @Query('day') day?: string, @Query('weekStart') weekStart?: string) {
    return this.attendancesService.schedule(user.tenantId, day, weekStart);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  find(@CurrentUser() user: any, @Param('id') id: string) {
    return this.attendancesService.findOne(user.tenantId, id);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  create(@CurrentUser() user: any, @Body() data: CreateAttendanceDto, @Req() req: any) {
    return this.attendancesService.create(user, data, req.requestId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() data: UpdateAttendanceDto,
    @Req() req: any,
  ) {
    return this.attendancesService.update(user, id, data, req.requestId);
  }

  @Delete(':id')
  @Roles('ADMIN', 'GESTOR')
  remove(@CurrentUser() user: any, @Param('id') id: string, @Req() req: any) {
    return this.attendancesService.remove(user, id, req.requestId);
  }
}
