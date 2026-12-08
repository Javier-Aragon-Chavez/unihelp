import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { IncidentsService } from './incidents.service';

@ApiTags('Incidencias')
@ApiBearerAuth('access-token')
@Controller('incidents')
@UseGuards(AuthGuard)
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
}
