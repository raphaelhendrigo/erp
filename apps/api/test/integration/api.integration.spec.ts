import { INestApplication, VersioningType } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AuthController } from '../../src/modules/auth/auth.controller';
import { PersonsController } from '../../src/modules/persons/persons.controller';
import { FamiliesController } from '../../src/modules/families/families.controller';
import { AttendancesController } from '../../src/modules/attendances/attendances.controller';
import { TicketsController } from '../../src/modules/tickets/tickets.controller';
import { LgpdController } from '../../src/modules/lgpd/lgpd.controller';
import { AuthService } from '../../src/modules/auth/auth.service';
import { PersonsService } from '../../src/modules/persons/persons.service';
import { FamiliesService } from '../../src/modules/families/families.service';
import { AttendancesService } from '../../src/modules/attendances/attendances.service';
import { TicketsService } from '../../src/modules/tickets/tickets.service';
import { LgpdService } from '../../src/modules/lgpd/lgpd.service';

describe('Integration API (Supertest)', () => {
  let app: INestApplication;

  const authServiceMock = {
    login: jest.fn().mockResolvedValue({
      accessToken: 'access',
      refreshToken: 'refresh',
      user: {
        id: 'u1',
        name: 'Admin',
        email: 'admin@demo.local',
        tenantId: 'tenant-demo',
        roles: ['ADMIN'],
      },
    }),
    refresh: jest.fn(),
    logout: jest.fn(),
    requestPasswordReset: jest.fn(),
    resetPassword: jest.fn(),
    changePassword: jest.fn(),
  };

  const personsServiceMock = {
    list: jest.fn().mockResolvedValue({ data: [], total: 0, page: 1, pageSize: 20 }),
    create: jest.fn().mockResolvedValue({ id: 'person-1', firstName: 'Ana', lastName: 'Silva' }),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    anonymize: jest.fn().mockResolvedValue({ success: true }),
  };

  const familiesServiceMock = {
    list: jest.fn().mockResolvedValue([]),
    findOne: jest.fn(),
    create: jest.fn().mockResolvedValue({ id: 'family-1', code: 'FAM-0001' }),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const attendancesServiceMock = {
    list: jest.fn().mockResolvedValue([]),
    schedule: jest.fn().mockResolvedValue([]),
    findOne: jest.fn(),
    create: jest.fn().mockResolvedValue({ id: 'att-1', type: 'ACOLHIDA' }),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const ticketsServiceMock = {
    list: jest.fn().mockResolvedValue([]),
    findOne: jest.fn(),
    create: jest.fn().mockResolvedValue({
      id: 'ticket-1',
      protocol: 'SUP-2026-123456',
      responseRemainingMin: 30,
      resolveRemainingMin: 240,
    }),
    update: jest.fn(),
    exportCsv: jest.fn().mockResolvedValue('protocol,status\nSUP-1,ABERTO'),
    severityStats: jest.fn().mockResolvedValue([{ severity: 'P1', total: 1 }]),
  };

  const lgpdServiceMock = {
    exportPersonData: jest.fn().mockResolvedValue(Buffer.from('zip-content')),
    anonymize: jest.fn().mockResolvedValue({ success: true }),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [
        AuthController,
        PersonsController,
        FamiliesController,
        AttendancesController,
        TicketsController,
        LgpdController,
      ],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: PersonsService, useValue: personsServiceMock },
        { provide: FamiliesService, useValue: familiesServiceMock },
        { provide: AttendancesService, useValue: attendancesServiceMock },
        { provide: TicketsService, useValue: ticketsServiceMock },
        { provide: LgpdService, useValue: lgpdServiceMock },
      ],
    }).compile();

    app = moduleRef.createNestApplication();

    app.use((req: any, _res: any, next: () => void) => {
      req.user = {
        sub: 'u1',
        tenantId: 'tenant-demo',
        roles: ['ADMIN'],
      };
      req.requestId = 'req-test';
      next();
    });

    app.enableVersioning({
      type: VersioningType.URI,
      prefix: 'v',
    });
    app.setGlobalPrefix('api');

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('auth/login', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@demo.local', password: 'Admin#1234' })
      .expect(201);

    expect(res.body.accessToken).toBe('access');
    expect(authServiceMock.login).toHaveBeenCalled();
  });

  it('CRUD pessoa/família e atendimento', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/persons')
      .send({
        firstName: 'Ana',
        lastName: 'Silva',
        cpf: '123.456.789-01',
        birthDate: '1990-01-01',
        sex: 'F',
        phone: '(11) 99999-0000',
        email: 'ana@demo.local',
        addressLine: 'Rua A',
        city: 'Cidade Exemplo',
        state: 'SP',
        zipCode: '13000000',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/families')
      .send({
        code: 'FAM-1001',
        declaredIncome: 1200,
        vulnerabilities: ['Desemprego'],
        members: [{ personId: 'person-1', kinship: 'Responsável', isHead: true }],
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/attendances')
      .send({
        personId: 'person-1',
        unitId: 'unit-1',
        technicianId: 'u1',
        type: 'ACOLHIDA',
        summary: 'Atendimento inicial',
        occurredAt: new Date().toISOString(),
        baseLegal: 'Política pública',
      })
      .expect(201);

    expect(personsServiceMock.create).toHaveBeenCalled();
    expect(familiesServiceMock.create).toHaveBeenCalled();
    expect(attendancesServiceMock.create).toHaveBeenCalled();
  });

  it('ticket SLA e export LGPD', async () => {
    const ticketRes = await request(app.getHttpServer())
      .post('/api/v1/tickets')
      .send({
        category: 'Cadastro',
        severity: 'P2',
        description: 'Falha no cadastro',
      })
      .expect(201);

    expect(ticketRes.body.responseRemainingMin).toBe(30);

    const lgpdRes = await request(app.getHttpServer())
      .post('/api/v1/lgpd/person/person-1/export')
      .expect(201);

    expect(lgpdRes.body).toBeDefined();
    expect(lgpdServiceMock.exportPersonData).toHaveBeenCalled();
  });
});
