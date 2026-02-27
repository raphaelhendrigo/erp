import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

export class CreatePersonDto {
  @IsString()
  @MinLength(2)
  firstName!: string;

  @IsString()
  @MinLength(2)
  lastName!: string;

  @IsString()
  @Length(11, 14)
  cpf!: string;

  @IsOptional()
  @IsString()
  nis?: string;

  @IsDateString()
  birthDate!: string;

  @IsEnum(['F', 'M', 'OUTRO'])
  sex!: 'F' | 'M' | 'OUTRO';

  @IsString()
  phone!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsString()
  addressLine!: string;

  @IsString()
  city!: string;

  @IsString()
  @Length(2, 2)
  state!: string;

  @IsString()
  zipCode!: string;
}
