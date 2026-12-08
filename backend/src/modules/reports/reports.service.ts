import { Injectable } from '@nestjs/common';
import { IncidentCategory, IncidentPriority, IncidentStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';

const MS_PER_HOUR = 3_600_000;

/** Convierte los grupos de Prisma en un conteo que incluye las claves en cero */
function countBy<K extends string>(
  keys: Record<string, K>,
  groups: { key: K; total: number }[],
): Record<K, number> {
  const result = {} as Record<K, number>;
  for (const key of Object.values(keys)) result[key] = 0;
  for (const group of groups) result[group.key] = group.total;
  return result;
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const [status, category, priority, resolutions] = await Promise.all([
      this.prisma.incident.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.incident.groupBy({ by: ['category'], _count: { _all: true } }),
      this.prisma.incident.groupBy({ by: ['priority'], _count: { _all: true } }),
      this.prisma.incidentHistory.findMany({
        where: { status: IncidentStatus.RESUELTA },
        select: { createdAt: true, incident: { select: { createdAt: true } } },
      }),
    ]);

    const hours = resolutions.map(
      (entry) => (entry.createdAt.getTime() - entry.incident.createdAt.getTime()) / MS_PER_HOUR,
    );

    return {
      total: status.reduce((sum, group) => sum + group._count._all, 0),
      byStatus: countBy(IncidentStatus, status.map((g) => ({ key: g.status, total: g._count._all }))),
      byCategory: countBy(IncidentCategory, category.map((g) => ({ key: g.category, total: g._count._all }))),
      byPriority: countBy(IncidentPriority, priority.map((g) => ({ key: g.priority, total: g._count._all }))),
      averageResolutionHours: hours.length
        ? hours.reduce((sum, value) => sum + value, 0) / hours.length
        : null,
    };
  }
}
