import { IsOptional, IsString } from 'class-validator';

export class AddCaseUpdateDto {
  @IsString()
  note!: string;

  @IsOptional()
  @IsString()
  nextStep?: string;
}
