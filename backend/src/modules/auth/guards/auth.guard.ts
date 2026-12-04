import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class AuthGuardClass extends AuthGuard('jwt') {}

export { AuthGuardClass as AuthGuard };