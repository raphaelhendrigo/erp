import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { PersonsModule } from './modules/persons/persons.module';
import { FamiliesModule } from './modules/families/families.module';
import { AttendancesModule } from './modules/attendances/attendances.module';
import { CreasModule } from './modules/creas/creas.module';
import { BenefitsModule } from './modules/benefits/benefits.module';
import { SheltersModule } from './modules/shelters/shelters.module';
import { TicketsModule } from './modules/tickets/tickets.module';
import { ReportsModule } from './modules/reports/reports.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { LgpdModule } from './modules/lgpd/lgpd.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { HealthModule } from './modules/health/health.module';
import { AuditModule } from './modules/audit/audit.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { JobsModule } from './jobs/jobs.module';
import { AppThrottlerGuard } from './common/guards/app-throttler.guard';
import { UnitsModule } from './modules/units/units.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        redact: {
          paths: ['req.headers.authorization', '*.password', '*.cpf', '*.nis'],
          censor: '[REDACTED]',
        },
        customProps: (req: any) => ({ requestId: req.requestId }),
      },
    }),
    ThrottlerModule.forRoot([
      {
        ttl: Number(process.env.RATE_LIMIT_TTL ?? 60) * 1000,
        limit: Number(process.env.RATE_LIMIT_LIMIT ?? 100),
      },
    ]),
    PrismaModule,
    JobsModule,
    AuditModule,
    AuthModule,
    UsersModule,
    UnitsModule,
    PersonsModule,
    FamiliesModule,
    AttendancesModule,
    CreasModule,
    BenefitsModule,
    SheltersModule,
    TicketsModule,
    ReportsModule,
    DashboardModule,
    IntegrationsModule,
    LgpdModule,
    UploadsModule,
    HealthModule,
    MetricsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_GUARD,
      useClass: AppThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
