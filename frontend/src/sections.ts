import type { Role } from './api/types'

// Única definición de qué secciones ve cada rol (menú e inicio)
const SECTIONS: { path: string; title: string; description: string; roles?: Role[] }[] = [
  { path: '/incidencias', title: 'Incidencias', description: 'Registrar, atender y consultar el historial.' },
  {
    path: '/indicadores',
    title: 'Indicadores',
    description: 'Totales y tiempos de resolución.',
    roles: ['COORDINADOR', 'ADMINISTRADOR'],
  },
  { path: '/usuarios', title: 'Usuarios', description: 'Cuentas, roles y áreas.', roles: ['ADMINISTRADOR'] },
]

export const sectionsFor = (role: Role) => SECTIONS.filter((s) => !s.roles || s.roles.includes(role))
