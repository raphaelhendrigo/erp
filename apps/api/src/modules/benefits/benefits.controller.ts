import { Body, Controller, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateBenefitDto } from './dto/create-benefit.dto';
import { UpdateBenefitStatusDto } from './dto/update-benefit-status.dto';
import { BenefitsService } from './benefits.service';

@ApiTags('benefits')
@ApiBearerAuth()
@Controller({ path: 'benefits', version: '1' })
export class BenefitsController {
  constructor(private readonly benefitsService: BenefitsService) {}

  @Get()
  @Roles('ADMIN', 'GESTOR', 'TECNICO', 'LEITURA')
  list(
    @CurrentUser() user: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('unitId') unitId?: string,
  ) {
    return this.benefitsService.list(user.tenantId, from, to, unitId);
  }

  @Get('summary/month')
  @Roles('ADMIN', 'GESTOR', 'LEITURA')
  summary(@CurrentUser() user: any) {
    return this.benefitsService.summaryByMonth(user.tenantId);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  create(@CurrentUser() user: any, @Body() data: CreateBenefitDto, @Req() req: any) {
    return this.benefitsService.create(user, data, req.requestId);
  }

  @Patch(':id/status')
  @Roles('ADMIN', 'GESTOR', 'TECNICO')
  updateStatus(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() data: UpdateBenefitStatusDto,
    @Req() req: any,
  ) {
    return this.benefitsService.updateStatus(user, id, data, req.requestId);
  }
}
