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
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { PersonsService } from './persons.service';

@ApiTags('persons')
@ApiBearerAuth()
@Controller({ path: 'persons', version: '1' })
export class PersonsController {
  constructor(private readonly personsService: PersonsService) {}

  @Get()
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  list(
    @CurrentUser() user: any,
    @Query('search') search?: string,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
  ) {
    return this.personsService.list(user.tenantId, search, Number(page), Number(pageSize));
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  find(@CurrentUser() user: any, @Param('id') id: string) {
    return this.personsService.findOne(user.tenantId, id);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  create(@CurrentUser() user: any, @Body() data: CreatePersonDto, @Req() req: any) {
    return this.personsService.create(user, data, req.requestId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() data: UpdatePersonDto,
    @Req() req: any,
  ) {
    return this.personsService.update(user, id, data, req.requestId);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@CurrentUser() user: any, @Param('id') id: string, @Req() req: any) {
    return this.personsService.remove(user, id, req.requestId);
  }
}
