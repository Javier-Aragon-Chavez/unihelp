import { Role } from '@prisma/client';

/** Forma de request.user tras validar el JWT */
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
}
