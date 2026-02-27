import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateCreasCaseDto } from './dto/create-case.dto';
import { AddCaseUpdateDto } from './dto/add-case-update.dto';
import { CreasService } from './creas.service';

@ApiTags('creas')
@ApiBearerAuth()
@Controller({ path: 'creas/cases', version: '1' })
export class CreasController {
  constructor(private readonly creasService: CreasService) {}

  @Get()
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  list(@CurrentUser() user: any) {
    return this.creasService.list(user.tenantId);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  create(@CurrentUser() user: any, @Body() data: CreateCreasCaseDto, @Req() req: any) {
    return this.creasService.create(user, data, req.requestId);
  }

  @Post(':id/updates')
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  addUpdate(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() data: AddCaseUpdateDto,
    @Req() req: any,
  ) {
    return this.creasService.addUpdate(user, id, data, req.requestId);
  }
}
