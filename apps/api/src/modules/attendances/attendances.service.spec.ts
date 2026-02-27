import { AttendancesService } from './attendances.service';

describe('AttendancesService', () => {
  const prisma: any = {
    attendance: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    referral: {
      create: jest.fn(),
    },
  };

  const auditService = {
    log: jest.fn(),
  };

  const service = new AttendancesService(prisma, auditService as any);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('cria atendimento com encaminhamento', async () => {
    prisma.attendance.create.mockResolvedValue({
      id: 'att-1',
      tenantId: 'tenant-demo',
      personId: 'person-1',
      familyId: null,
      unitId: 'unit-1',
      technicianId: 'tec-1',
      type: 'ACOLHIDA',
      summary: 'Resumo',
      occurredAt: new Date(),
      baseLegal: 'Política pública',
    });

    prisma.attendance.findFirst.mockResolvedValue({
      id: 'att-1',
      person: null,
      family: null,
      referrals: [],
    });

    const result = await service.create(
      { tenantId: 'tenant-demo', sub: 'user-1' },
      {
        personId: 'person-1',
        unitId: 'unit-1',
        technicianId: 'tec-1',
        type: 'ACOLHIDA',
        summary: 'Resumo',
        occurredAt: new Date().toISOString(),
        baseLegal: 'Política pública',
        referral: 'Encaminhar para benefício eventual',
      },
      'req-1',
    );

    expect(prisma.attendance.create).toHaveBeenCalled();
    expect(prisma.referral.create).toHaveBeenCalled();
    expect(auditService.log).toHaveBeenCalledWith(
      expect.objectContaining({ module: 'ATTENDANCES', action: 'CREATE' }),
    );
    expect(result.id).toBe('att-1');
  });
});
