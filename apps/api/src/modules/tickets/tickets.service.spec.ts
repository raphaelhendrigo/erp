import { TicketsService } from './tickets.service';

describe('TicketsService', () => {
  const prisma: any = {
    ticket: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    ticketComment: {
      create: jest.fn(),
    },
    $queryRawUnsafe: jest.fn(),
  };

  const auditService = { log: jest.fn() };
  const jobsQueue = { add: jest.fn() };

  const service = new TicketsService(prisma, auditService as any, jobsQueue as any);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calcula SLA por severidade', () => {
    expect(service.computeSla('P1')).toEqual({ response: 15, resolve: 120 });
    expect(service.computeSla('P4')).toEqual({ response: 240, resolve: 1440 });
  });

  it('cria chamado com protocolo e agenda job', async () => {
    const now = new Date();
    prisma.ticket.create.mockResolvedValue({
      id: 'ticket-1',
      protocol: 'SUP-2026-123456',
      category: 'Cadastro',
      severity: 'P2',
      description: 'Erro',
      status: 'ABERTO',
      slaResponseMinutes: 30,
      slaResolveMinutes: 240,
      dueResponseAt: new Date(now.getTime() + 1800000),
      dueResolveAt: new Date(now.getTime() + 240 * 60000),
      firstResponseAt: null,
      resolvedAt: null,
      comments: [],
      attachments: [],
    });

    const result = await service.create(
      { tenantId: 'tenant-demo', sub: 'user-1' },
      {
        category: 'Cadastro',
        severity: 'P2',
        description: 'Erro',
      },
      'req-1',
    );

    expect(prisma.ticket.create).toHaveBeenCalled();
    expect(jobsQueue.add).toHaveBeenCalledWith('ticket.sla-check', expect.any(Object));
    expect(auditService.log).toHaveBeenCalledWith(expect.objectContaining({ module: 'TICKETS' }));
    expect(result.protocol).toContain('SUP-');
  });
});
