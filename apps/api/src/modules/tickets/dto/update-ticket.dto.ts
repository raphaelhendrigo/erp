import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateTicketDto {
  @IsOptional()
  @IsEnum(['ABERTO', 'EM_ANDAMENTO', 'RESOLVIDO', 'FECHADO'])
  status?: 'ABERTO' | 'EM_ANDAMENTO' | 'RESOLVIDO' | 'FECHADO';

  @IsOptional()
  @IsString()
  comment?: string;
}
