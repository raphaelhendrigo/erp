import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateShelterDto {
  @IsString()
  personId!: string;

  @IsString()
  institution!: string;

  @IsDateString()
  entryDate!: string;

  @IsOptional()
  @IsDateString()
  exitDate?: string;

  @IsString()
  reason!: string;

  @IsString()
  situation!: string;
}
