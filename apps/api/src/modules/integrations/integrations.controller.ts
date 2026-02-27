import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { IntegrationsService } from './integrations.service';

@ApiTags('integrations')
@ApiBearerAuth()
@Controller({ path: 'integrations', version: '1' })
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Post('stubs/rest-client')
  @Roles('ADMIN', 'GESTOR')
  restStub(
    @CurrentUser() user: any,
    @Body() payload: any,
    @Headers('x-correlation-id') correlationId?: string,
  ) {
    return this.integrationsService.restStub(user, payload, correlationId ?? randomUUID());
  }

  @Post('stubs/soap-client')
  @Roles('ADMIN', 'GESTOR')
  soapStub(
    @CurrentUser() user: any,
    @Body() payload: any,
    @Headers('x-correlation-id') correlationId?: string,
  ) {
    return this.integrationsService.soapStub(user, payload, correlationId ?? randomUUID());
  }

  @Get('logs')
  @Roles('ADMIN', 'GESTOR')
  logs(@CurrentUser() user: any) {
    return this.integrationsService.list(user.tenantId);
  }
}
