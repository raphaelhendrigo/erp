import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateTicketDto {
  @IsString()
  category!: string;

  @IsEnum(['P1', 'P2', 'P3', 'P4'])
  severity!: 'P1' | 'P2' | 'P3' | 'P4';

  @IsString()
  description!: string;

  @IsOptional()
  @IsString()
  attachmentName?: string;
}
