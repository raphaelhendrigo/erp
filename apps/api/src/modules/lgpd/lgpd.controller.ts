import { Controller, Header, Param, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { LgpdService } from './lgpd.service';

@ApiTags('lgpd')
@ApiBearerAuth()
@Controller({ path: 'lgpd', version: '1' })
export class LgpdController {
  constructor(private readonly lgpdService: LgpdService) {}

  @Post('person/:id/export')
  @Header('Content-Type', 'application/zip')
  @Roles('ADMIN', 'GESTOR')
  export(@CurrentUser() user: any, @Param('id') id: string, @Req() req: any) {
    return this.lgpdService.exportPersonData(user, id, req.requestId);
  }

  @Post('person/:id/anonymize')
  @Roles('ADMIN')
  anonymize(@CurrentUser() user: any, @Param('id') id: string, @Req() req: any) {
    return this.lgpdService.anonymize(user, id, req.requestId);
  }
}
