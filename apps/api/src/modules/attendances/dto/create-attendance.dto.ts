import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateAttendanceDto {
  @IsOptional()
  @IsString()
  personId?: string;

  @IsOptional()
  @IsString()
  familyId?: string;

  @IsString()
  unitId!: string;

  @IsString()
  technicianId!: string;

  @IsEnum(['ACOLHIDA', 'VISITA', 'ACOMPANHAMENTO'])
  type!: 'ACOLHIDA' | 'VISITA' | 'ACOMPANHAMENTO';

  @IsString()
  summary!: string;

  @IsDateString()
  occurredAt!: string;

  @IsString()
  baseLegal!: string;

  @IsOptional()
  @IsString()
  referral?: string;
}
