import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { AssignIncidentDto } from './dto/assign-incident.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { IncidentsService } from './incidents.service';

@ApiTags('Incidencias')
@ApiBearerAuth('access-token')
@Controller('incidents')
@UseGuards(AuthGuard, RolesGuard)
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar una incidencia' })
  create(@Body() dto: CreateIncidentDto, @Request() req: { user: AuthenticatedUser }) {
    return this.incidentsService.create(dto, req.user);
  }

  @Get()
  @ApiOperation({ summary: 'Listar las incidencias visibles según el rol' })
  findAll(@Request() req: { user: AuthenticatedUser }) {
    return this.incidentsService.findAll(req.user);
  }

  @Patch(':id/assign')
  @Roles(Role.COORDINADOR, Role.ADMINISTRADOR)
  @ApiOperation({ summary: 'Asignar un técnico responsable' })
  assign(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignIncidentDto,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.incidentsService.assign(id, dto.assigneeId, req.user);
  }

  @Patch(':id/status')
  @Roles(Role.TECNICO)
  @ApiOperation({ summary: 'Avanzar el estado de una incidencia asignada' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStatusDto,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.incidentsService.updateStatus(id, dto, req.user);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Consultar el historial de atención' })
  findHistory(@Param('id', ParseUUIDPipe) id: string, @Request() req: { user: AuthenticatedUser }) {
    return this.incidentsService.findHistory(id, req.user);
  }
}
