import { Module } from '@nestjs/common';
import { SheltersController } from './shelters.controller';
import { SheltersService } from './shelters.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  controllers: [SheltersController],
  providers: [SheltersService],
  imports: [AuditModule],
})
export class SheltersModule {}
