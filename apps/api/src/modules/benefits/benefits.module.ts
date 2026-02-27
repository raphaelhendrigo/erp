import { Module } from '@nestjs/common';
import { BenefitsController } from './benefits.controller';
import { BenefitsService } from './benefits.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  controllers: [BenefitsController],
  providers: [BenefitsService],
  imports: [AuditModule],
  exports: [BenefitsService],
})
export class BenefitsModule {}
