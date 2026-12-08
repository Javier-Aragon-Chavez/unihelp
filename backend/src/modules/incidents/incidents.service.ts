import { Injectable } from '@nestjs/common';
import { IncidentStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateIncidentDto } from './dto/create-incident.dto';

// Solo se expone el nombre de las personas relacionadas
const incidentInclude = {
  requester: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true } },
} satisfies Prisma.IncidentInclude;

@Injectable()
export class IncidentsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateIncidentDto, user: AuthenticatedUser) {
    // Escritura anidada: incidencia e historial se guardan en la misma transacción
    return this.prisma.incident.create({
      data: {
        ...dto,
        requesterId: user.id,
        history: { create: { authorId: user.id, status: IncidentStatus.PENDIENTE } },
      },
      include: incidentInclude,
    });
  }

  findAll(user: AuthenticatedUser) {
    return this.prisma.incident.findMany({
      where: this.visibleTo(user),
      include: incidentInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  private visibleTo(user: AuthenticatedUser): Prisma.IncidentWhereInput {
    switch (user.role) {
      case Role.ADMINISTRADOR:
      case Role.COORDINADOR:
        return {};
      case Role.TECNICO:
        return { assigneeId: user.id };
      default:
        return { requesterId: user.id };
    }
  }
}
