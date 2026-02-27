import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  imports: [AuditModule],
  exports: [UsersService],
})
export class UsersModule {}
