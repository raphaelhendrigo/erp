import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CryptoUtil } from '../../common/utils/crypto.util';
import { maskCpf, normalizeDigits } from '../../common/utils/format.util';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';

@Injectable()
export class PersonsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  private toOutput(person: any) {
    return {
      id: person.id,
      firstName: person.firstName,
      lastName: person.lastName,
      cpf: CryptoUtil.decrypt(person.cpfEncrypted),
      cpfMasked: maskCpf(CryptoUtil.decrypt(person.cpfEncrypted)),
      nis: person.nisEncrypted ? CryptoUtil.decrypt(person.nisEncrypted) : null,
      birthDate: person.birthDate,
      sex: person.sex,
      phone: person.phone,
      email: person.email,
      addressLine: person.addressLine,
      city: person.city,
      state: person.state,
      zipCode: person.zipCode,
      anonymizedAt: person.anonymizedAt,
      createdAt: person.createdAt,
      updatedAt: person.updatedAt,
    };
  }

  async create(currentUser: any, data: CreatePersonDto, requestId?: string) {
    const cpfDigits = normalizeDigits(data.cpf);
    const cpfHash = CryptoUtil.hashDeterministic(cpfDigits);

    const exists = await this.prisma.person.findFirst({
      where: { tenantId: currentUser.tenantId, cpfHash },
    });
    if (exists) {
      throw new BadRequestException('CPF já cadastrado para o tenant.');
    }

    const person = await this.prisma.person.create({
      data: {
        tenantId: currentUser.tenantId,
        firstName: data.firstName,
        lastName: data.lastName,
        cpfEncrypted: CryptoUtil.encrypt(cpfDigits),
        cpfHash,
        nisEncrypted: data.nis ? CryptoUtil.encrypt(normalizeDigits(data.nis)) : null,
        nisHash: data.nis ? CryptoUtil.hashDeterministic(normalizeDigits(data.nis)) : null,
        birthDate: new Date(data.birthDate),
        sex: data.sex,
        phone: data.phone,
        email: data.email,
        addressLine: data.addressLine,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        createdBy: currentUser.sub,
        updatedBy: currentUser.sub,
      },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'CREATE',
      module: 'PERSONS',
      entityId: person.id,
      requestId,
      metadata: { cpfMasked: maskCpf(cpfDigits) },
    });

    return this.toOutput(person);
  }

  async list(tenantId: string, search?: string, page = 1, pageSize = 20) {
    const where: Prisma.PersonWhereInput = { tenantId };
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
      const digits = normalizeDigits(search);
      if (digits.length >= 11) {
        where.OR.push({ cpfHash: CryptoUtil.hashDeterministic(digits) });
      }
    }

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.person.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.person.count({ where }),
    ]);

    return {
      data: rows.map((p: any) => this.toOutput(p)),
      total,
      page,
      pageSize,
    };
  }

  async findOne(tenantId: string, id: string) {
    const person = await this.prisma.person.findFirst({ where: { id, tenantId } });
    if (!person) throw new NotFoundException('Pessoa não encontrada.');
    return this.toOutput(person);
  }

  async update(currentUser: any, id: string, data: UpdatePersonDto, requestId?: string) {
    const existing = await this.prisma.person.findFirst({
      where: { id, tenantId: currentUser.tenantId },
    });
    if (!existing) throw new NotFoundException('Pessoa não encontrada.');

    const updateData: Prisma.PersonUncheckedUpdateInput = {
      firstName: data.firstName,
      lastName: data.lastName,
      birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
      sex: data.sex,
      phone: data.phone,
      email: data.email,
      addressLine: data.addressLine,
      city: data.city,
      state: data.state,
      zipCode: data.zipCode,
      updatedBy: currentUser.sub,
    };

    if (data.cpf) {
      const digits = normalizeDigits(data.cpf);
      updateData.cpfEncrypted = CryptoUtil.encrypt(digits);
      updateData.cpfHash = CryptoUtil.hashDeterministic(digits);
    }

    if (data.nis !== undefined) {
      if (data.nis) {
        const digits = normalizeDigits(data.nis);
        updateData.nisEncrypted = CryptoUtil.encrypt(digits);
        updateData.nisHash = CryptoUtil.hashDeterministic(digits);
      } else {
        updateData.nisEncrypted = null;
        updateData.nisHash = null;
      }
    }

    const person = await this.prisma.person.update({ where: { id }, data: updateData });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'UPDATE',
      module: 'PERSONS',
      entityId: id,
      requestId,
    });

    return this.toOutput(person);
  }

  async remove(currentUser: any, id: string, requestId?: string) {
    const existing = await this.prisma.person.findFirst({
      where: { id, tenantId: currentUser.tenantId },
    });
    if (!existing) throw new NotFoundException('Pessoa não encontrada.');

    await this.prisma.person.delete({ where: { id } });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'DELETE',
      module: 'PERSONS',
      entityId: id,
      requestId,
    });

    return { success: true };
  }

  async anonymize(currentUser: any, id: string, requestId?: string) {
    const person = await this.prisma.person.findFirst({
      where: { id, tenantId: currentUser.tenantId },
    });
    if (!person) throw new NotFoundException('Pessoa não encontrada.');

    await this.prisma.person.update({
      where: { id },
      data: {
        firstName: 'ANONIMIZADO',
        lastName: person.id.slice(0, 6),
        cpfEncrypted: CryptoUtil.encrypt('00000000000'),
        cpfHash: CryptoUtil.hashDeterministic('00000000000'),
        nisEncrypted: null,
        nisHash: null,
        phone: '0000000000',
        email: null,
        addressLine: 'ANONIMIZADO',
        city: 'ANONIMIZADO',
        state: 'NA',
        zipCode: '00000000',
        anonymizedAt: new Date(),
        updatedBy: currentUser.sub,
      },
    });

    await this.auditService.log({
      tenantId: currentUser.tenantId,
      userId: currentUser.sub,
      action: 'ANONYMIZE',
      module: 'LGPD',
      entityId: id,
      requestId,
    });

    return { success: true };
  }
}
