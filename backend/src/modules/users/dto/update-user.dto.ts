import { IsEmail, IsString, MinLength, IsOptional, IsIn } from 'class-validator';
import { Role } from '@prisma/client';

export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  area?: string;

  @IsOptional()
  @IsIn(['SOLICITANTE', 'TECNICO', 'COORDINADOR', 'ADMINISTRADOR'])
  role?: Role;

  @IsOptional()
  isActive?: boolean;
}