# UniHelp — Sistema de Gestión de Reportes de Soporte Institucional

Aplicación web para registrar, asignar y dar seguimiento a reportes de fallas y solicitudes de soporte relacionadas con equipos de cómputo, internet, proyectores, mobiliario e infraestructura institucional.

## Arquitectura
- **Patrón:** Monolítica modular
- **Backend:** NestJS (TypeScript) + PostgreSQL + Prisma ORM + JWT (RBAC)
- **Frontend:** React + Vite (TypeScript)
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
├── frontend/                # Cliente React
├── ANALISIS_PROBLEMA.md     # Requerimientos, reglas y alcance
├── INFORME_EJECUCION.md     # Tareas realizadas y verificación
├── matriz_actores.md        # Análisis de actores y responsabilidades
├── PROPUESTA_ARQUITECTURA.MD  # Propuesta de arquitectura
├── PROPUESTA_STACK.MD       # Propuesta de stack tecnológico
├── PLAN_DESARROLLO.md       # Plan de desarrollo por fases y tareas
└── README.md                # Este archivo
```

## Requerimientos previos

- Node.js 20.19+ o 22.12+ (lo exige Vite)
- Docker Desktop (incluye Docker Compose)
- Git

## Instalación

```bash
git clone https://github.com/Javier-Aragon-Chavez/unihelp
cd unihelp
```

### 1. Backend y base de datos

```bash
cd backend
cp .env.example .env     # define SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD
docker compose up -d --build
npm install
npm run prisma:generate
npm run prisma:seed      # crea el administrador inicial
```

El contenedor aplica las migraciones al arrancar.

- API: `http://localhost:3000/api`
- Estado: `http://localhost:3000/api/health`
- Swagger: `http://localhost:3000/api/docs`

### 2. Frontend

En otra terminal, desde la raíz:

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`.

## Primer uso

1. Entra con el administrador definido en `backend/.env`.
2. En **Usuarios**, crea un Técnico y un Coordinador.
3. En **Crear una cuenta** (sin sesión iniciada), registra un Solicitante.
4. El Solicitante registra una incidencia en **Incidencias**.
5. El Coordinador la asigna al Técnico.
6. El Técnico inicia la atención y la marca como resuelta.
7. Revisa el **Historial** y, como Coordinador o Administrador, los **Indicadores**.

## Desarrollo sin contenedor para el backend

```bash
cd backend
docker compose up -d postgres
npm install
npx prisma migrate dev
npm run start:dev
```

## Solución de problemas

| Síntoma | Solución |
|---------|----------|
| Puerto 3000, 5173 o 5432 ocupado | Cierra el programa que lo usa. |
| El login falla con el administrador | Ejecuta `npm run prisma:seed`. El seed no cambia la contraseña de un administrador que ya existe. |
| Cambios del backend que no se ven | `docker compose up -d --build backend` |

## Reglas de trabajo con Git

1. **Commits descriptivos:** Cada commit debe tener un mensaje claro que explique qué se hizo y por qué.
   - Ejemplo: `feat(auth): agregar módulo de autenticación con JWT y roles`
   - Ejemplo: `fix(users): corregir validación de correo duplicado`
2. **No subir credenciales:** Nunca hacer commit de archivos `.env` con contraseñas reales. Usar `.env.example` como plantilla.
3. **Una rama por funcionalidad:** Crear ramas a partir de `main` para cada tarea del plan de desarrollo.
4. **Mantener README actualizado:** Actualizar este archivo cuando cambie la estructura, dependencias o instrucciones de despliegue.
5. **Participación del equipo:** Cada integrante debe hacer commits en el repositorio y revisar los pull requests de los demás.

## Estado del proyecto

Funciona: registro e inicio de sesión, incidencias, asignación, estados, historial, indicadores y administración de usuarios. El alcance y lo pendiente están en `ANALISIS_PROBLEMA.md` e `INFORME_EJECUCION.md`.

## Licencia

Interno — Institución educativa