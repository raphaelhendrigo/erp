import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateShelterDto } from './dto/create-shelter.dto';
import { SheltersService } from './shelters.service';

@ApiTags('shelters')
@ApiBearerAuth()
@Controller({ path: 'shelters', version: '1' })
export class SheltersController {
  constructor(private readonly sheltersService: SheltersService) {}

  @Get()
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  list(@CurrentUser() user: any) {
    return this.sheltersService.list(user.tenantId);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  create(@CurrentUser() user: any, @Body() data: CreateShelterDto, @Req() req: any) {
    return this.sheltersService.create(user, data, req.requestId);
  }
}
