import { Module } from '@nestjs/common';
import { LgpdController } from './lgpd.controller';
import { LgpdService } from './lgpd.service';
import { PersonsModule } from '../persons/persons.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  controllers: [LgpdController],
  providers: [LgpdService],
  imports: [PersonsModule, AuditModule],
})
export class LgpdModule {}
