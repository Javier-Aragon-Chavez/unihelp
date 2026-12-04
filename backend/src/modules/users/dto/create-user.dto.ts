import { IsEmail, IsString, MinLength, IsOptional, IsIn } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  area?: string;

  @IsOptional()
  @IsIn(['SOLICITANTE', 'TECNICO', 'COORDINADOR', 'ADMINISTRADOR'])
  role?: Role;
}