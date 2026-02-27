import { Module } from '@nestjs/common';
import { PersonsController } from './persons.controller';
import { PersonsService } from './persons.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  controllers: [PersonsController],
  providers: [PersonsService],
  imports: [AuditModule],
  exports: [PersonsService],
})
export class PersonsModule {}
