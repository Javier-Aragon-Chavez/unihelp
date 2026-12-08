// Texto visible para los valores que devuelve la API
const LABELS: Record<string, string> = {
  SOLICITANTE: 'Solicitante',
  TECNICO: 'Técnico',
  COORDINADOR: 'Coordinador',
  ADMINISTRADOR: 'Administrador',
  HARDWARE: 'Hardware',
  SOFTWARE: 'Software',
  RED: 'Red',
  INFRAESTRUCTURA: 'Infraestructura',
  OTRO: 'Otro',
  BAJA: 'Baja',
  MEDIA: 'Media',
  ALTA: 'Alta',
  PENDIENTE: 'Pendiente',
  ASIGNADA: 'Asignada',
  EN_PROCESO: 'En proceso',
  RESUELTA: 'Resuelta',
}

export const label = (value: string) => LABELS[value] ?? value
