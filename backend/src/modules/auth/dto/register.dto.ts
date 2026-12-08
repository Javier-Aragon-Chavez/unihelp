import { OmitType } from '@nestjs/swagger';
import { CreateUserDto } from '../../users/dto/create-user.dto';

// Sin "role": quien se autorregistra siempre queda como SOLICITANTE
export class RegisterDto extends OmitType(CreateUserDto, ['role'] as const) {}
