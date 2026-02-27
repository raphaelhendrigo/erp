import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [MulterModule.register({ dest: 'uploads' }), AuditModule],
  controllers: [UploadsController],
  providers: [UploadsService],
})
export class UploadsModule {}
