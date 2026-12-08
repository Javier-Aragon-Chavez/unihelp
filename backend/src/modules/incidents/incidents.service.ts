import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Incident, IncidentStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

// Solo se expone el nombre de las personas relacionadas
const incidentInclude = {
  requester: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true } },
} satisfies Prisma.IncidentInclude;

// Único avance permitido desde cada estado; ASIGNADA solo se alcanza asignando
const NEXT_STATUS: Partial<Record<IncidentStatus, IncidentStatus>> = {
  [IncidentStatus.ASIGNADA]: IncidentStatus.EN_PROCESO,
  [IncidentStatus.EN_PROCESO]: IncidentStatus.RESUELTA,
};

@Injectable()
export class IncidentsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateIncidentDto, user: AuthenticatedUser) {
    // Escritura anidada: incidencia e historial se guardan en la misma transacción
    return this.prisma.incident.create({
      data: {
        description: dto.description,
        category: dto.category,
        priority: dto.priority,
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

  async assign(id: string, assigneeId: string, user: AuthenticatedUser) {
    const incident = await this.findVisible(id, user);
    if (incident.status === IncidentStatus.RESUELTA) {
      throw new ConflictException('La incidencia ya está resuelta');
    }
    const technician = await this.prisma.user.findFirst({
      where: { id: assigneeId, role: Role.TECNICO, isActive: true },
    });
    if (!technician) {
      throw new BadRequestException('El responsable debe ser un técnico activo');
    }
    return this.transition(incident, user, {
      status: IncidentStatus.ASIGNADA,
      assigneeId,
      comment: `Asignada a ${technician.name}`,
    });
  }

  async updateStatus(id: string, dto: UpdateStatusDto, user: AuthenticatedUser) {
    const incident = await this.findVisible(id, user);
    if (incident.assigneeId !== user.id) {
      throw new ForbiddenException('Solo el técnico responsable puede cambiar el estado');
    }
    if (NEXT_STATUS[incident.status] !== dto.status) {
      throw new ConflictException(`No se puede pasar de ${incident.status} a ${dto.status}`);
    }
    return this.transition(incident, user, { status: dto.status, comment: dto.comment });
  }

  async findHistory(id: string, user: AuthenticatedUser) {
    await this.findVisible(id, user);
    return this.prisma.incidentHistory.findMany({
      where: { incidentId: id },
      include: { author: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  // Una incidencia ajena responde 404 para no revelar que existe
  private async findVisible(id: string, user: AuthenticatedUser) {
    const incident = await this.prisma.incident.findFirst({
      where: { id, ...this.visibleTo(user) },
    });
    if (!incident) {
      throw new NotFoundException('Incidencia no encontrada');
    }
    return incident;
  }

  /** Aplica el cambio y lo registra en el historial dentro de una transacción */
  private transition(
    current: Incident,
    user: AuthenticatedUser,
    change: { status: IncidentStatus; assigneeId?: string; comment?: string },
  ) {
    const { status, assigneeId, comment } = change;
    return this.prisma.$transaction(async (tx) => {
      // Condicionar a la versión leída evita pisar un cambio simultáneo
      const { count } = await tx.incident.updateMany({
        where: { id: current.id, updatedAt: current.updatedAt },
        data: { status, assigneeId },
      });
      if (count === 0) {
        throw new ConflictException('La incidencia cambió; recarga e intenta de nuevo');
      }
      await tx.incidentHistory.create({
        data: { incidentId: current.id, authorId: user.id, status, comment },
      });
      return tx.incident.findUniqueOrThrow({ where: { id: current.id }, include: incidentInclude });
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
