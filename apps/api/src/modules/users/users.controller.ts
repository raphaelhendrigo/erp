import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles('ADMIN', 'GESTOR')
  list(@CurrentUser() user: any) {
    return this.usersService.list(user.tenantId);
  }

  @Get('permissions')
  @Roles('ADMIN', 'GESTOR')
  permissions() {
    return this.usersService.permissions();
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR')
  find(@CurrentUser() user: any, @Param('id') id: string) {
    return this.usersService.findById(user.tenantId, id);
  }

  @Post()
  @Roles('ADMIN')
  create(@CurrentUser() user: any, @Body() data: CreateUserDto, @Req() req: any) {
    return this.usersService.create(user, data, req.requestId);
  }

  @Patch(':id')
  @Roles('ADMIN')
  update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() data: UpdateUserDto,
    @Req() req: any,
  ) {
    return this.usersService.update(user, id, data, req.requestId);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@CurrentUser() user: any, @Param('id') id: string, @Req() req: any) {
    return this.usersService.remove(user, id, req.requestId);
  }
}
