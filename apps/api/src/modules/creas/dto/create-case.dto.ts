import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateCreasCaseDto {
  @IsOptional()
  @IsString()
  personId?: string;

  @IsOptional()
  @IsString()
  familyId?: string;

  @IsString()
  nature!: string;

  @IsString()
  riskLevel!: string;

  @IsString()
  measures!: string;

  @IsString()
  status!: string;

  @IsDateString()
  openedAt!: string;
}
