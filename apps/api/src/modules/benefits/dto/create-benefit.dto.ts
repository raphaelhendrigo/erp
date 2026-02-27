import { IsDateString, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateBenefitDto {
  @IsOptional()
  @IsString()
  personId?: string;

  @IsOptional()
  @IsString()
  familyId?: string;

  @IsString()
  unitId!: string;

  @IsEnum(['SOLICITADO', 'EM_ANALISE', 'DEFERIDO', 'INDEFERIDO'])
  status!: 'SOLICITADO' | 'EM_ANALISE' | 'DEFERIDO' | 'INDEFERIDO';

  @IsString()
  reason!: string;

  @IsNumber()
  amount!: number;

  @IsDateString()
  requestedAt!: string;

  @IsOptional()
  @IsDateString()
  decidedAt?: string;

  @IsString()
  baseLegal!: string;
}
