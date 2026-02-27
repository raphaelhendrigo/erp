import { PrismaClient, RoleName, TicketSeverity, TicketStatus, UnitType } from '@prisma/client';
import * as argon2 from 'argon2';
import { createCipheriv, createHash, randomBytes } from 'crypto';

const prisma = new PrismaClient();
const tenantId = process.env.DEFAULT_TENANT_ID ?? 'tenant-demo';

const encryptionKey = Buffer.from(
  process.env.ENCRYPTION_KEY ?? '01234567890123456789012345678901',
);

function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey, iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

function hash(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

function digits(n: number, size: number): string {
  return n.toString().padStart(size, '0');
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem<T>(items: T[]): T {
  return items[randomInt(0, items.length - 1)];
}

function randomDateWithinMonths(months = 12): Date {
  const now = Date.now();
  const past = now - months * 30 * 24 * 60 * 60 * 1000;
  return new Date(randomInt(past, now));
}

async function ensureRolesAndPermissions() {
  const permissions = [
    ['AUTH', 'LOGIN'],
    ['USERS', 'READ'],
    ['USERS', 'WRITE'],
    ['PERSONS', 'READ'],
    ['PERSONS', 'WRITE'],
    ['FAMILIES', 'READ'],
    ['FAMILIES', 'WRITE'],
    ['ATTENDANCES', 'READ'],
    ['ATTENDANCES', 'WRITE'],
    ['CREAS', 'READ'],
    ['CREAS', 'WRITE'],
    ['BENEFITS', 'READ'],
    ['BENEFITS', 'WRITE'],
    ['SHELTERS', 'READ'],
    ['SHELTERS', 'WRITE'],
    ['TICKETS', 'READ'],
    ['TICKETS', 'WRITE'],
    ['REPORTS', 'READ'],
    ['INTEGRATIONS', 'READ'],
    ['INTEGRATIONS', 'WRITE'],
    ['LGPD', 'EXPORT'],
    ['LGPD', 'ANONYMIZE'],
    ['AUDIT', 'READ'],
  ];

  for (const [module, action] of permissions) {
    await prisma.permission.upsert({
      where: { module_action: { module, action } },
      update: {},
      create: { module, action, description: `${module}:${action}` },
    });
  }

  const roles: RoleName[] = ['ADMIN', 'GESTOR', 'TECNICO', 'LEITURA'];
  for (const roleName of roles) {
    await prisma.role.upsert({ where: { name: roleName }, update: {}, create: { name: roleName } });
  }

  const rolePerms: Record<RoleName, string[]> = {
    ADMIN: permissions.map(([m, a]) => `${m}:${a}`),
    GESTOR: permissions
      .filter(([m, a]) => !(m === 'USERS' && a === 'WRITE') && !(m === 'LGPD' && a === 'ANONYMIZE'))
      .map(([m, a]) => `${m}:${a}`),
    TECNICO: permissions
      .filter(([m, a]) => ['PERSONS', 'FAMILIES', 'ATTENDANCES', 'CREAS', 'BENEFITS', 'SHELTERS', 'TICKETS'].includes(m) && a !== 'ANONYMIZE')
      .map(([m, a]) => `${m}:${a}`),
    LEITURA: permissions
      .filter(([, a]) => a === 'READ' || a === 'EXPORT')
      .map(([m, a]) => `${m}:${a}`),
  };

  for (const roleName of roles) {
    const role = await prisma.role.findUniqueOrThrow({ where: { name: roleName } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });

    for (const permKey of rolePerms[roleName]) {
      const [module, action] = permKey.split(':');
      const permission = await prisma.permission.findUniqueOrThrow({
        where: { module_action: { module, action } },
      });

      await prisma.rolePermission.create({
        data: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
    }
  }
}

async function upsertDemoUsers(units: { crasId: string; creasId: string }) {
  const users = [
    { name: 'Admin Demo', email: 'admin@demo.local', pass: 'Admin#1234', role: 'ADMIN', unitId: units.crasId },
    { name: 'Gestor Demo', email: 'gestor@demo.local', pass: 'Gestor#1234', role: 'GESTOR', unitId: units.crasId },
    { name: 'Tecnico Demo', email: 'tecnico@demo.local', pass: 'Tecnico#1234', role: 'TECNICO', unitId: units.creasId },
    { name: 'Leitura Demo', email: 'leitura@demo.local', pass: 'Leitura#1234', role: 'LEITURA', unitId: units.crasId },
  ] as const;

  for (const userData of users) {
    const passwordHash = await argon2.hash(userData.pass, { type: argon2.argon2id });
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {
        name: userData.name,
        passwordHash,
        tenantId,
        unitId: userData.unitId,
        isActive: true,
      },
      create: {
        name: userData.name,
        email: userData.email,
        passwordHash,
        tenantId,
        unitId: userData.unitId,
      },
    });

    await prisma.userRole.deleteMany({ where: { userId: user.id } });
    const role = await prisma.role.findUniqueOrThrow({ where: { name: userData.role } });
    await prisma.userRole.create({ data: { userId: user.id, roleId: role.id } });
  }
}

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.ticketComment.deleteMany();
  await prisma.ticketAttachment.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.benefitEvent.deleteMany();
  await prisma.benefit.deleteMany();
  await prisma.caseUpdate.deleteMany();
  await prisma.creasCase.deleteMany();
  await prisma.shelter.deleteMany();
  await prisma.referral.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.familyMember.deleteMany();
  await prisma.family.deleteMany();
  await prisma.document.deleteMany();
  await prisma.person.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.user.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.integrationLog.deleteMany();

  await prisma.tenant.upsert({
    where: { id: tenantId },
    update: { name: 'Município Demo' },
    create: { id: tenantId, name: 'Município Demo' },
  });

  await ensureRolesAndPermissions();

  const cras = await prisma.unit.create({
    data: {
      tenantId,
      name: 'CRAS Centro',
      type: UnitType.CRAS,
      city: 'Cidade Exemplo',
      state: 'SP',
    },
  });

  const creas = await prisma.unit.create({
    data: {
      tenantId,
      name: 'CREAS Norte',
      type: UnitType.CREAS,
      city: 'Cidade Exemplo',
      state: 'SP',
    },
  });

  await upsertDemoUsers({ crasId: cras.id, creasId: creas.id });

  const users = await prisma.user.findMany({ where: { tenantId } });
  const userIds = users.map((u: { id: string }) => u.id);
  const personIds: string[] = [];

  const firstNames = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elaine', 'Fabio', 'Gisele', 'Helena', 'Igor', 'Joana'];
  const lastNames = ['Silva', 'Santos', 'Souza', 'Oliveira', 'Costa', 'Pereira', 'Almeida', 'Moura'];
  const cities = ['Cidade Exemplo', 'Vila Nova', 'Jardim Sul'];

  for (let i = 1; i <= 50; i++) {
    const cpf = `${digits(10000000000 + i, 11)}`;
    const nis = `${digits(10000000000 + i * 3, 11)}`;
    const person = await prisma.person.create({
      data: {
        tenantId,
        firstName: randomItem(firstNames),
        lastName: randomItem(lastNames),
        cpfEncrypted: encrypt(cpf),
        cpfHash: hash(cpf),
        nisEncrypted: i % 3 === 0 ? null : encrypt(nis),
        nisHash: i % 3 === 0 ? null : hash(nis),
        birthDate: new Date(1970 + (i % 35), (i % 12), (i % 27) + 1),
        sex: i % 3 === 0 ? 'OUTRO' : i % 2 === 0 ? 'F' : 'M',
        phone: `1199${digits(100000 + i, 6)}`,
        email: `pessoa${i}@demo.local`,
        addressLine: `Rua Demo, ${i}`,
        city: randomItem(cities),
        state: 'SP',
        zipCode: `130${digits(1000 + i, 5)}`,
        createdBy: userIds[0],
        updatedBy: userIds[0],
      },
    });
    personIds.push(person.id);
  }

  const familyIds: string[] = [];
  const vulnOptions = ['Extrema pobreza', 'Violência doméstica', 'Desemprego', 'Insegurança alimentar'];

  for (let i = 1; i <= 20; i++) {
    const family = await prisma.family.create({
      data: {
        tenantId,
        code: `FAM-${digits(i, 4)}`,
        declaredIncome: randomInt(350, 3200),
        vulnerabilities: [randomItem(vulnOptions), randomItem(vulnOptions)],
        notes: 'Prontuário simplificado (PoC)',
        createdBy: userIds[1],
        updatedBy: userIds[1],
      },
    });

    familyIds.push(family.id);

    const membersCount = randomInt(2, 5);
    const start = (i - 1) * 2;
    for (let j = 0; j < membersCount; j++) {
      const personId = personIds[(start + j) % personIds.length];
      await prisma.familyMember.create({
        data: {
          tenantId,
          familyId: family.id,
          personId,
          kinship: j === 0 ? 'Responsável' : 'Dependente',
          isHead: j === 0,
        },
      });
    }
  }

  const attendanceTypes = ['ACOLHIDA', 'VISITA', 'ACOMPANHAMENTO'] as const;
  for (let i = 1; i <= 200; i++) {
    const personId = personIds[randomInt(0, personIds.length - 1)];
    const familyId = familyIds[randomInt(0, familyIds.length - 1)];
    const attendance = await prisma.attendance.create({
      data: {
        tenantId,
        personId: i % 2 === 0 ? personId : null,
        familyId: i % 2 !== 0 ? familyId : null,
        unitId: i % 4 === 0 ? creas.id : cras.id,
        technicianId: userIds[2],
        type: randomItem([...attendanceTypes]),
        summary: `Resumo de atendimento ${i}`,
        occurredAt: randomDateWithinMonths(12),
        baseLegal: 'Política pública',
        createdBy: userIds[2],
        updatedBy: userIds[2],
      },
    });

    if (i % 3 === 0) {
      await prisma.referral.create({
        data: {
          tenantId,
          attendanceId: attendance.id,
          personId: attendance.personId,
          familyId: attendance.familyId,
          description: 'Encaminhamento para rede socioassistencial',
          destination: 'Serviço Especializado',
          status: 'PENDENTE',
        },
      });
    }
  }

  const benefitStatuses = ['SOLICITADO', 'EM_ANALISE', 'DEFERIDO', 'INDEFERIDO'] as const;
  for (let i = 1; i <= 30; i++) {
    const status = randomItem([...benefitStatuses]);
    const benefit = await prisma.benefit.create({
      data: {
        tenantId,
        personId: personIds[randomInt(0, personIds.length - 1)],
        familyId: i % 2 === 0 ? familyIds[randomInt(0, familyIds.length - 1)] : null,
        unitId: cras.id,
        status,
        reason: `Solicitação benefício eventual #${i}`,
        amount: randomInt(150, 1200),
        requestedAt: randomDateWithinMonths(8),
        decidedAt: status === 'DEFERIDO' || status === 'INDEFERIDO' ? randomDateWithinMonths(6) : null,
        baseLegal: 'Política pública',
      },
    });

    await prisma.benefitEvent.create({
      data: {
        benefitId: benefit.id,
        eventType: 'CRIACAO',
        note: `Status inicial ${status}`,
      },
    });
  }

  const caseIds: string[] = [];
  for (let i = 1; i <= 15; i++) {
    const cc = await prisma.creasCase.create({
      data: {
        tenantId,
        personId: personIds[randomInt(0, personIds.length - 1)],
        nature: randomItem(['Violação de direitos', 'Trabalho infantil', 'Violência doméstica']),
        riskLevel: randomItem(['baixo', 'medio', 'alto']),
        measures: 'Acompanhamento psicossocial e jurídico',
        status: randomItem(['aberto', 'acompanhamento', 'encaminhado']),
        openedAt: randomDateWithinMonths(10),
      },
    });

    caseIds.push(cc.id);

    const updatesCount = randomInt(1, 4);
    for (let j = 0; j < updatesCount; j++) {
      await prisma.caseUpdate.create({
        data: {
          caseId: cc.id,
          note: `Atualização ${j + 1} do caso ${i}`,
          nextStep: 'Revisão em 30 dias',
          createdBy: userIds[2],
        },
      });
    }
  }

  for (let i = 1; i <= 10; i++) {
    await prisma.shelter.create({
      data: {
        tenantId,
        personId: personIds[randomInt(0, personIds.length - 1)],
        institution: randomItem(['Casa Esperança', 'Lar Vida', 'Abrigo Municipal']),
        entryDate: randomDateWithinMonths(18),
        exitDate: i % 3 === 0 ? randomDateWithinMonths(6) : null,
        reason: 'Medida protetiva',
        situation: i % 3 === 0 ? 'desligado' : 'acolhido',
      },
    });
  }

  const severityConfig: Record<TicketSeverity, { response: number; resolve: number }> = {
    P1: { response: 15, resolve: 120 },
    P2: { response: 30, resolve: 240 },
    P3: { response: 120, resolve: 480 },
    P4: { response: 240, resolve: 1440 },
  };

  const ticketStatuses: TicketStatus[] = ['ABERTO', 'EM_ANDAMENTO', 'RESOLVIDO', 'FECHADO'];

  for (let i = 1; i <= 40; i++) {
    const severity = randomItem<TicketSeverity>(['P1', 'P2', 'P3', 'P4']);
    const createdAt = randomDateWithinMonths(4);
    const sla = severityConfig[severity];
    const ticket = await prisma.ticket.create({
      data: {
        tenantId,
        protocol: `SUP-${new Date().getFullYear()}-${digits(100000 + i, 6)}`,
        category: randomItem(['Acesso', 'Cadastro', 'Relatório', 'Integração']),
        severity,
        description: `Chamado de suporte #${i}`,
        status: randomItem(ticketStatuses),
        slaResponseMinutes: sla.response,
        slaResolveMinutes: sla.resolve,
        dueResponseAt: new Date(createdAt.getTime() + sla.response * 60000),
        dueResolveAt: new Date(createdAt.getTime() + sla.resolve * 60000),
        createdBy: userIds[1],
        createdAt,
      },
    });

    await prisma.ticketComment.create({
      data: {
        ticketId: ticket.id,
        comment: 'Chamado aberto automaticamente na seed.',
        authorId: userIds[1],
      },
    });
  }

  for (let i = 1; i <= 8; i++) {
    await prisma.integrationLog.create({
      data: {
        tenantId,
        integration: i % 2 === 0 ? 'REST-STUB' : 'SOAP-STUB',
        endpoint: i % 2 === 0 ? '/integrations/stubs/rest-client' : '/integrations/stubs/soap-client',
        requestMeta: { payloadId: i },
        responseMeta: { status: 'ok' },
        statusCode: 200,
        correlationId: `corr-seed-${i}`,
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      tenantId,
      userId: userIds[0],
      action: 'SEED_COMPLETED',
      module: 'SYSTEM',
      metadata: { generatedAt: new Date().toISOString() },
    },
  });

  console.log('Seed finalizada com sucesso.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
