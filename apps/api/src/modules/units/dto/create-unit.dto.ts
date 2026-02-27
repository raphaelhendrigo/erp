import { IsEnum, IsString, Length } from 'class-validator';

export class CreateUnitDto {
  @IsString()
  name!: string;

  @IsEnum(['CRAS', 'CREAS', 'OUTRA'])
  type!: 'CRAS' | 'CREAS' | 'OUTRA';

  @IsString()
  city!: string;

  @IsString()
  @Length(2, 2)
  state!: string;
}
