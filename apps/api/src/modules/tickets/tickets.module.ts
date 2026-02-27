import { Module } from '@nestjs/common';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { AuditModule } from '../audit/audit.module';
import { JobsModule } from '../../jobs/jobs.module';

@Module({
  controllers: [TicketsController],
  providers: [TicketsService],
  imports: [AuditModule, JobsModule],
  exports: [TicketsService],
})
export class TicketsModule {}
