# UniHelp — Sistema de Gestión de Reportes de Soporte Institucional

Aplicación web para registrar, asignar y dar seguimiento a reportes de fallas y solicitudes de soporte relacionadas con equipos de cómputo, internet, proyectores, mobiliario e infraestructura institucional.

## Arquitectura
- **Patrón:** Monolítica modular
- **Backend:** NestJS (TypeScript) + PostgreSQL + Prisma ORM + JWT (RBAC)
- **Frontend:** React + Vite (login y gestión de usuarios; ver `frontend/README.md`)
- **Despliegue:** Docker + Docker Compose

## Estructura del repositorio

```
unihelp/
├── backend/                 # Código del servidor NestJS
│   ├── prisma/              # Esquema y migraciones de base de datos
│   ├── src/                 # Código fuente del backend
│   ├── docker-compose.yml   # Orquestación de contenedores
│   ├── Dockerfile           # Imagen del backend
│   ├── package.json         # Dependencias del backend
│   └── .env.example         # Ejemplo de variables de entorno
├── frontend/                # Código del cliente React (Fase 2)
├── docs/                    # Documentación de usuario y operaciones
├── matriz_actores.md        # Análisis de actores y responsabilidades
├── PROPUESTA_ARQUITECTURA.MD  # Propuesta de arquitectura
├── PROPUESTA_STACK.MD       # Propuesta de stack tecnológico
├── PLAN_DESARROLLO.md       # Plan de desarrollo por fases y tareas
└── README.md                # Este archivo
```

## Requerimientos previos

- Node.js 20+
- npm o yarn
- PostgreSQL 15+ (o Docker para despliegue contenedorizado)

## Inicio rápido (backend)

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>
cd unihelp/backend

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con los valores adecuados (NUNCA subir .env al repositorio)

# 4. Generar cliente de Prisma y aplicar migraciones
npx prisma generate
npx prisma migrate dev

# 5. Iniciar en modo desarrollo
npm run start:dev
```

El backend estará disponible en `http://localhost:3000` y la documentación Swagger en `http://localhost:3000/api/docs`.

## Reglas de trabajo con Git

1. **Commits descriptivos:** Cada commit debe tener un mensaje claro que explique qué se hizo y por qué.
   - Ejemplo: `feat(auth): agregar módulo de autenticación con JWT y roles`
   - Ejemplo: `fix(users): corregir validación de correo duplicado`
2. **No subir credenciales:** Nunca hacer commit de archivos `.env` con contraseñas reales. Usar `.env.example` como plantilla.
3. **Una rama por funcionalidad:** Crear ramas a partir de `main` para cada tarea del plan de desarrollo.
4. **Mantener README actualizado:** Actualizar este archivo cuando cambie la estructura, dependencias o instrucciones de despliegue.
5. **Participación del equipo:** Cada integrante debe hacer commits en el repositorio y revisar los pull requests de los demás.

## Estados del proyecto

| Fase | Estado | Descripción |
|------|--------|-------------|
| Análisis de requisitos | ✅ Completado | Problema, objetivos, requisitos funcionales y no funcionales |
| Matriz de actores | ✅ Completado | Actores, responsabilidades, permisos y conflictos |
| Arquitectura | ✅ Completado | Monolítica modular seleccionada |
| Stack tecnológico | ✅ Completado | NestJS, PostgreSQL, Prisma, React, JWT, Docker |
| Plan de desarrollo | ✅ Completado | 3 fases, 22 tareas identificadas |
| Fase 1: Backend | 🚧 En progreso | Tareas F1-01 a F1-03 completadas |
| Fase 2: Frontend | 🚧 En progreso | Login, rutas por rol y gestión de usuarios |
| Fase 3: Integración | ⏳ Pendiente | Docker, pruebas E2E, documentación |

## Licencia

Interno — Institución educativa