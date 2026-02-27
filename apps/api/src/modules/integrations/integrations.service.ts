import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class IntegrationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async log(tenantId: string, integration: string, endpoint: string, requestMeta: any, responseMeta: any, statusCode: number, correlationId: string) {
    return this.prisma.integrationLog.create({
      data: {
        tenantId,
        integration,
        endpoint,
        requestMeta,
        responseMeta,
        statusCode,
        correlationId,
      },
    });
  }

  async restStub(currentUser: any, payload: any, correlationId: string) {
    const response = {
      externalId: `EXT-${Math.floor(Math.random() * 100000)}`,
      status: 'RECEBIDO',
      payloadEcho: payload,
    };

    await this.log(
      currentUser.tenantId,
      'REST-STUB',
      '/integrations/stubs/rest-client',
      payload,
      response,
      200,
      correlationId,
    );

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'CALL',
      module: 'INTEGRATIONS',
      metadata: { correlationId },
    });

    return response;
  }

  async soapStub(currentUser: any, payload: any, correlationId: string) {
    const response = {
      envelope: '<soap:Envelope><soap:Body><Result>OK</Result></soap:Body></soap:Envelope>',
      received: payload,
    };

    await this.log(
      currentUser.tenantId,
      'SOAP-STUB',
      '/integrations/stubs/soap-client',
      payload,
      response,
      200,
      correlationId,
    );

    return response;
  }

  list(tenantId: string) {
    return this.prisma.integrationLog.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }
}
