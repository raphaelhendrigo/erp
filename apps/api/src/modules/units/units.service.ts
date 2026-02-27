import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUnitDto } from './dto/create-unit.dto';

@Injectable()
export class UnitsService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string) {
    return this.prisma.unit.findMany({ where: { tenantId }, orderBy: { name: 'asc' } });
  }

  create(currentUser: any, data: CreateUnitDto) {
    return this.prisma.unit.create({
      data: {
        tenantId: currentUser.tenantId,
        name: data.name,
        type: data.type,
        city: data.city,
        state: data.state,
      },
    });
  }
}
