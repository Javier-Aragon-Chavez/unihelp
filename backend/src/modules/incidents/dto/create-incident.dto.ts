import { IncidentCategory, IncidentPriority } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsEnum, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateIncidentDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description: string;

  @IsEnum(IncidentCategory)
  category: IncidentCategory;

  @IsEnum(IncidentPriority)
  priority: IncidentPriority;
}
