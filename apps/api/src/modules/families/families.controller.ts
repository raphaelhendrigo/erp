import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateFamilyDto } from './dto/create-family.dto';
import { UpdateFamilyDto } from './dto/update-family.dto';
import { FamiliesService } from './families.service';

@ApiTags('families')
@ApiBearerAuth()
@Controller({ path: 'families', version: '1' })
export class FamiliesController {
  constructor(private readonly familiesService: FamiliesService) {}

  @Get()
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  list(@CurrentUser() user: any) {
    return this.familiesService.list(user.tenantId);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  find(@CurrentUser() user: any, @Param('id') id: string) {
    return this.familiesService.findOne(user.tenantId, id);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  create(@CurrentUser() user: any, @Body() data: CreateFamilyDto, @Req() req: any) {
    return this.familiesService.create(user, data, req.requestId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() data: UpdateFamilyDto,
    @Req() req: any,
  ) {
    return this.familiesService.update(user, id, data, req.requestId);
  }

  @Delete(':id')
  @Roles('ADMIN', 'GESTOR')
  remove(@CurrentUser() user: any, @Param('id') id: string, @Req() req: any) {
    return this.familiesService.remove(user, id, req.requestId);
  }
}
