import { Module } from '@nestjs/common';
import { FamiliesController } from './families.controller';
import { FamiliesService } from './families.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  controllers: [FamiliesController],
  providers: [FamiliesService],
  imports: [AuditModule],
  exports: [FamiliesService],
})
export class FamiliesModule {}
