import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UnitsService } from './units.service';

@ApiTags('units')
@ApiBearerAuth()
@Controller({ path: 'units', version: '1' })
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Get()
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  list(@CurrentUser() user: any) {
    return this.unitsService.list(user.tenantId);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR')
  create(@CurrentUser() user: any, @Body() data: CreateUnitDto) {
    return this.unitsService.create(user, data);
  }
}
