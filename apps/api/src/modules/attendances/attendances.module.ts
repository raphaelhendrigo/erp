import { Module } from '@nestjs/common';
import { AttendancesController } from './attendances.controller';
import { AttendancesService } from './attendances.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  controllers: [AttendancesController],
  providers: [AttendancesService],
  imports: [AuditModule],
  exports: [AttendancesService],
})
export class AttendancesModule {}
