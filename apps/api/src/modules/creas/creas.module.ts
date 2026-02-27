import { Module } from '@nestjs/common';
import { CreasController } from './creas.controller';
import { CreasService } from './creas.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  controllers: [CreasController],
  providers: [CreasService],
  imports: [AuditModule],
})
export class CreasModule {}
