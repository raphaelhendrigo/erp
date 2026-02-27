import { Module } from '@nestjs/common';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  controllers: [IntegrationsController],
  providers: [IntegrationsService],
  imports: [AuditModule],
})
export class IntegrationsModule {}
