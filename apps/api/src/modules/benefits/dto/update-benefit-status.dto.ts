import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateBenefitStatusDto {
  @IsEnum(['SOLICITADO', 'EM_ANALISE', 'DEFERIDO', 'INDEFERIDO'])
  status!: 'SOLICITADO' | 'EM_ANALISE' | 'DEFERIDO' | 'INDEFERIDO';

  @IsOptional()
  @IsString()
  note?: string;
}
