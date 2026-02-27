import { IsArray, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class FamilyMemberInput {
  @IsString()
  personId!: string;

  @IsString()
  kinship!: string;

  @IsOptional()
  isHead?: boolean;
}

export class CreateFamilyDto {
  @IsString()
  code!: string;

  @IsNumber()
  declaredIncome!: number;

  @IsArray()
  @IsString({ each: true })
  vulnerabilities!: string[];

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FamilyMemberInput)
  members!: FamilyMemberInput[];
}
