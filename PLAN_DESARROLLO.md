# Plan de Desarrollo — Sistema UniHelp

**Producto:** UniHelp — Sistema de Gestión de Reportes de Soporte Institucional
**Versión:** 2.0 (reemplaza la versión 1.0 del 3 de diciembre de 2026)
**Fecha:** 5 de diciembre de 2026
**Estado:** Para revisión y aprobación. **Ninguna tarea se ejecutará hasta su aprobación.**
**Archivo:** PLAN_DESARROLLO.md
**Documentos base (aprobados):** `matriz_actores.md`, `PROPUESTA_ARQUITECTURA.MD`, `PROPUESTA_STACK.MD`

---

## 1. Introducción

Este plan organiza el desarrollo del MVP de UniHelp sobre la arquitectura **monolítica modular** y el stack aprobado: NestJS, PostgreSQL, Prisma, React + Vite, JWT y Docker Compose.

### 1.1 Orden de ejecución

| Fase | Nombre | Prefijo | Propósito |
|------|--------|---------|-----------|
| 0 | Saneamiento del punto de partida | `F0` | Dejar compilable y verificable el código existente antes de construir sobre él. |
| 1 | Base de datos | `F1` | Modelo de datos completo, migraciones y datos semilla. |
| 2 | Backend | `F2` | API REST con RBAC, reglas de negocio, auditoría y pruebas. |
| 3 | Frontend | `F3` | Interfaz React por rol, consumiendo la API. |
| 4 | Integración y despliegue | `F4` | Unión de capas, contenedores, seguridad, pruebas E2E, documentación y piloto. |

### 1.2 Cambios respecto a la versión 1.0

- Se añade la **Fase 0**. El código actual **no compila** (ver §2), por lo que no se pueden dar por terminadas F1-01 a F1-03 como indica el `README.md`.
- Base de datos y backend se separan en dos fases para que el modelo de datos se revise antes de escribir servicios.
- Se cubren requisitos aprobados que la v1.0 omitía:
  - Rol Auditor/Dirección (AS-03).
  - Tabla de auditoría.
  - Notas internas.
  - Cierre automático (CF-01).
  - Alertas de reportes "En espera".
  - Anulación lógica (CF-04).
  - Reincidencias (CF-05).
  - Roles múltiples (CF-06).
  - Solicitudes de cambio de catálogo (CF-08).
  - Áreas colaboradoras (CF-03).
  - Exportación de indicadores.
- Todas las rutas se expresan relativas a `unihelp/` (`backend/...`, `frontend/...`).
- Se corrigen inconsistencias:
  - Swagger está en `/api/docs`, no en `/api`.
  - El frontend no puede publicarse en el puerto 3000, que usa el backend.
- Las dependencias que no figuran en el stack aprobado se listan como **decisiones pendientes** (§3). No se asumen.

---

## 2. Diagnóstico del punto de partida (estado real del repositorio)

Revisión realizada el 5 de diciembre de 2026 sobre `unihelp/backend` (commit `877f951`).

| # | Hallazgo | Evidencia | Consecuencia |
|---|----------|-----------|--------------|
| P-01 | Falta la dependencia `passport-local` y sus tipos. | `backend/src/modules/auth/strategies/local.strategy.ts` la importa, pero no figura en `package.json`. | El build falla. |
| P-02 | Rutas de importación incorrectas a la capa de datos. | `users.module.ts` y `users.service.ts` importan `../../database/...`, pero el módulo está en `src/modules/database/`. | El build falla. |
| P-03 | `LocalStrategy` no está registrada como provider. | Falta en `providers` de `auth.module.ts`. | `POST /api/auth/login` fallaría con "Unknown authentication strategy". |
| P-04 | El login valida las credenciales dos veces. | `LocalAuthGuard` valida y luego `authService.login()` vuelve a llamar a `validateUser`. | Doble consulta y doble `bcrypt`. |
| P-05 | Secreto JWT con valor por defecto inseguro. | `'default_secret'` en `auth.module.ts` y `jwt.strategy.ts`. | Si falta la variable, se firman tokens con un secreto conocido. |
| P-06 | El Coordinador puede crear y editar usuarios. | `users.controller.ts` permite `COORDINADOR` en `POST` y `PATCH`. | Contradice la matriz (M07 es exclusivo del Administrador). |
| P-07 | No existe el rol Auditor. | `enum Role` en `schema.prisma`. | AS-03 no puede representarse. |
| P-08 | El esquema solo tiene `User`. | `prisma/schema.prisma`. | Faltan reportes, catálogos, auditoría, etc. |
| P-09 | No hay migraciones. | No existe `prisma/migrations/`. | `prisma migrate deploy` en Docker no crea tablas. |
| P-10 | Volumen `./dist:/app/dist` en Compose. | `backend/docker-compose.yml`. | Oculta el `dist` compilado de la imagen y el contenedor puede no arrancar. |
| P-11 | Credenciales en texto plano en Compose. | `docker-compose.yml` (`unihelp123`, `JWT_SECRET`). | Riesgo de filtrar secretos. |
| P-12 | Scripts sin herramientas instaladas. | `jest`, `eslint` y `prettier` no están en `devDependencies`, y no existe `test/`. | `npm test`, `npm run lint` y `npm run format` fallan. |
| P-13 | Versión de Node distinta entre entornos. | Local v26 frente a `node:20` en el `Dockerfile`. | Posibles diferencias de comportamiento. |
| P-14 | `package-lock.json` vacío en la raíz del workspace. | Archivo fuera de `unihelp/`. | Ruido; indica un `npm` ejecutado en la carpeta equivocada. |
| P-15 | `UsersService.update` usa `data: any`. | `users.service.ts`. | Rompe el tipado estricto y permite, por ejemplo, cambiar el rol sin control. |

**Reutilizable:**
- Estructura NestJS.
- `ValidationPipe` global con `whitelist`.
- Swagger en `/api/docs`.
- Prefijo `/api`.
- `PrismaService` y `DatabaseModule` (`@Global`).
- Baja lógica de usuarios.
- Hash con `bcryptjs`.
- `RolesGuard` con decorador `@Roles`.
- Endpoint `GET /api/health`.

---

## 3. Decisiones pendientes (requieren aprobación antes de la tarea indicada)

| ID | Decisión | Opción recomendada | Alternativa | Bloquea |
|----|----------|--------------------|-------------|---------|
| D-01 | Alta de cuentas | Solo el Administrador crea cuentas (credenciales institucionales, según la matriz). Sin registro público. | Autorregistro restringido al dominio de correo institucional. | F2-03, F3-03 |
| D-02 | Almacenamiento del JWT | Cookie `HttpOnly` + `SameSite=Strict`, con el mismo origen gracias al proxy de Vite en desarrollo y a Nginx en producción. | Header `Authorization: Bearer` con el token en memoria o `localStorage`. | F2-03, F3-02 |
| D-03 | Roles múltiples (CF-06) | Tabla `UserRole` (N:M) con **rol activo** en el JWT, que el usuario cambia sin reautenticarse. | Un solo rol por usuario (más simple, pero no cumple CF-06). | F1-02, F2-03 |
| D-04 | Alcance del Coordinador | Lectura global y escritura solo sobre su área. Se configura en `SystemSetting`. | Solo su área. | F2-06 |
| D-05 | Dependencias nuevas de backend | `@nestjs/schedule` (procesos programados), `@nestjs/event-emitter` (desacoplar notificaciones y auditoría), `@nestjs/throttler` (límite de intentos de login), `helmet`. Para pruebas: `jest`, `ts-jest`, `supertest`, `eslint`, `prettier`. | Implementación manual sin librerías. | F0-02, F2-01, F2-09, F2-10 |
| D-06 | Dependencias de frontend | `react-router-dom` y `axios` (obligatorias por la v1.0). Estilos con **CSS Modules**, sin dependencia; alternativa: Tailwind. Formularios con `react-hook-form` + `zod`; alternativa: validación manual. Pruebas con `vitest` + Testing Library + `msw`. Gráficas con `recharts`; alternativa: tablas y barras en CSS. | — | F3-01 |
| D-07 | Herramientas E2E y de carga | `Playwright` para E2E y `k6` para carga. | Checklist manual documentado. | F4-04, F4-05 |
| D-08 | Calendario de días hábiles | Lunes a viernes, con feriados institucionales en la tabla `Holiday` que mantiene el Administrador. | Solo lunes a viernes. | F1-05, F2-10 |
| D-09 | Correo institucional (CF-07) | Fuera del MVP: solo notificaciones internas, con una interfaz `NotificationChannel` preparada para correo. | Incluir SMTP en el MVP con aprobación escrita de TI. | F2-09 |
| D-10 | Estado "Rechazado" | Solo Coordinador o Administrador, desde `RECIBIDO` o `ASIGNADO`, con motivo obligatorio (p. ej., duplicado o fuera de alcance). | El Técnico también puede rechazar. | F2-08 |

---

## 4. Convenciones del plan

- **Rutas:** relativas a `unihelp/`. Los endpoints llevan el prefijo global `/api`.
- **Ramas:** una por tarea, con el formato `feature/<ID>-<slug>` (ej. `feature/F2-08-maquina-estados`). Se integran por *pull request* con revisión de al menos otro integrante.
- **Commits:** Conventional Commits, por ejemplo `feat(reports): ...` o `fix(auth): ...`.
- **Capas en backend (por módulo):**
  - `controller`: delgado; solo HTTP, DTO y guardias.
  - `service`: lógica de negocio.
  - `repository`: acceso a datos con Prisma, solo cuando la consulta no es trivial.
  - `dto`: validación con `class-validator`.
  - `entities`: respuesta serializada sin campos sensibles.
- **Tipos de prueba:**
  - **U** (unitaria): servicios y lógica pura, con dependencias simuladas.
  - **I** (integración): endpoint + BD de prueba con `supertest`.
  - **E2E**: navegador, flujo completo.
  - **M** (manual): verificación documentada.
- **Definición de terminado (DoD) global**, aplicable a todas las tareas además de sus criterios propios:
  1. `npm run build` y `npm run lint` sin errores en el paquete afectado.
  2. Pruebas de la tarea escritas y en verde, sin bajar la cobertura del módulo.
  3. Sin `any` explícito, sin bloques `catch` vacíos y sin secretos en el código.
  4. Endpoints nuevos documentados en Swagger, con DTOs y códigos de respuesta.
  5. *Pull request* revisado y aprobado; `README.md` actualizado si cambian comandos o variables de entorno.

---

## 5. FASE 0 — Saneamiento del punto de partida

**Objetivo:** que el backend existente compile, arranque y tenga herramientas de calidad antes de añadir funcionalidad.

### F0-01 · Corregir la compilación y el arranque del backend

- **Descripción:** resolver P-01 a P-05 y P-14. Para ello:
  - Instalar `passport-local` y `@types/passport-local`.
  - Corregir las importaciones a `src/modules/database/`.
  - Registrar `LocalStrategy`.
  - Hacer que `login` use el usuario ya validado por el guard (`req.user`).
  - Validar las variables de entorno al arrancar con `ConfigModule.forRoot({ validate })`, usando `class-validator`, que ya está instalado, y eliminar `'default_secret'`.
  - Borrar el `package-lock.json` huérfano de la raíz del workspace.
- **Archivos:**
  - Modificar `backend/package.json`, `backend/package-lock.json`, `backend/src/app.module.ts`, `backend/src/modules/auth/auth.module.ts`, `auth.controller.ts`, `auth.service.ts`, `strategies/jwt.strategy.ts`, `backend/src/modules/users/users.module.ts` y `users.service.ts`.
  - Crear `backend/src/config/env.validation.ts`.
  - Eliminar `../package-lock.json`, en la raíz del workspace.
- **Dependencias:** ninguna.
- **Resultado esperado:** el backend compila y arranca conectado a PostgreSQL.
- **Criterios de terminado:**
  - `npm run build` sin errores.
  - `npm run start:dev` arranca, y sin `JWT_SECRET` el proceso termina con un mensaje explícito.
  - `GET /api/health` responde 200.
- **Pruebas:**
  - M: arranque con `.env` válido y sin `JWT_SECRET`.
  - M: `POST /api/auth/login` con un usuario creado a mano responde 200 con token; con contraseña incorrecta, 401.

### F0-02 · Herramientas de calidad y pruebas

- **Descripción:** instalar y configurar Jest (`ts-jest`), `supertest`, ESLint y Prettier (D-05). Crear la configuración E2E referenciada en `package.json` y una prueba de humo.
- **Archivos:**
  - Modificar `backend/package.json` (devDependencies y bloque `jest`).
  - Crear `backend/.eslintrc.js`, `backend/.prettierrc`, `backend/test/jest-e2e.json`, `backend/test/health.e2e-spec.ts` y `backend/src/app.controller.spec.ts`.
- **Dependencias:** F0-01.
- **Resultado esperado:** los scripts `test`, `test:e2e`, `test:cov`, `lint` y `format` funcionan.
- **Criterios de terminado:**
  - Los cinco scripts terminan sin error.
  - Existe al menos una prueba U y una I en verde.
- **Pruebas:**
  - U: `AppController.health()`.
  - I: `GET /api/health` → 200.

### F0-03 · Entorno Docker de desarrollo y versión de Node

- **Descripción:** resolver P-10, P-11 y P-13. Para ello:
  - Quitar el volumen `./dist`.
  - Mover las credenciales a `env_file`.
  - Crear `.dockerignore`.
  - Hacer el `Dockerfile` multietapa: build, luego `prisma generate`, luego una imagen de runtime con usuario no root.
  - Fijar Node 20 LTS con `.nvmrc` y `engines`.
- **Archivos:**
  - Modificar `backend/docker-compose.yml`, `backend/Dockerfile`, `backend/package.json` (`engines`) y `backend/.env.example`.
  - Crear `backend/.dockerignore` y `backend/.nvmrc`.
- **Dependencias:** F0-01.
- **Resultado esperado:** `docker compose up -d` levanta PostgreSQL y el backend en contenedores.
- **Criterios de terminado:**
  - `docker compose up -d postgres` muestra el servicio *healthy*.
  - La imagen del backend se construye y responde en `/api/health`.
  - No queda ningún secreto en `docker-compose.yml`.
- **Pruebas:**
  - M: `docker compose up -d --build`; `docker compose ps`; `curl http://localhost:3000/api/health`.
  - M: reiniciar el contenedor de PostgreSQL y comprobar que los datos persisten.

---

## 6. FASE 1 — Base de datos

**Objetivo:** un modelo relacional completo, versionado con migraciones y con datos semilla, que represente actores, catálogos, el ciclo de vida del reporte, la auditoría y las reglas de conflicto CF-01 a CF-08.

### F1-01 · Diseño del modelo de datos (ERD y diccionario)

- **Descripción:** documentar entidades, atributos, tipos, relaciones, índices, restricciones e integridad referencial. Fijar estas políticas:
  - Ningún reporte se borra físicamente (`onDelete: Restrict`, CF-04).
  - Claves UUID.
  - Fechas en UTC.
  - Enumeraciones para estados.
  - Tablas para los catálogos editables.
- **Archivos:** crear `docs/modelo-datos.md`, con un diagrama Mermaid `erDiagram` y el diccionario de datos.
- **Dependencias:** decisiones D-03 y D-08 tomadas.
- **Resultado esperado:** un modelo aprobado que sirve de contrato para F1-02 a F1-05.
- **Criterios de terminado:**
  - Cada módulo M01 a M09 y cada conflicto CF-01 a CF-08 se mapea a una o más entidades.
  - Revisión y aprobación por el equipo.
- **Pruebas:** M: revisión cruzada contra `matriz_actores.md`, con una checklist de trazabilidad en el propio documento.

### F1-02 · Esquema Prisma: identidad, roles y áreas

- **Descripción:**
  - Ampliar `enum Role` con `AUDITOR`.
  - Crear `Area` (Sistemas, Infraestructura, Mantenimiento, Audiovisuales).
  - Crear `UserRole` (userId, role, areaId opcional; único por usuario, rol y área) para CF-06.
  - Ajustar `User`: `areaId` como FK, `phone`, `isActive`, `lastLoginAt`.
  - Retirar `User.role` en favor de `UserRole`, según D-03.
- **Archivos:** modificar `backend/prisma/schema.prisma`.
- **Dependencias:** F1-01, F0-01.
- **Resultado esperado:** un modelo de usuarios capaz de representar a una persona con varios roles.
- **Criterios de terminado:**
  - `npx prisma validate` y `npx prisma format` sin errores.
  - Índices definidos en `email`, `UserRole.userId` y `UserRole.areaId`.
- **Pruebas:** M: `prisma validate`. La prueba de inserción real queda en F1-06.

### F1-03 · Esquema Prisma: catálogos de referencia

- **Descripción:**
  - Crear `Category`, con `areaId` responsable para el enrutamiento automático.
  - Crear `Building` y `Location` (con `buildingId` y el aula o espacio).
  - Crear `Priority`: `code` (BAJA, MEDIA, ALTA, CRITICA), `level`, `responseTimeHours` y `requiresAuthorization` (RB-02).
  - Todas las tablas llevan `isActive`, para desactivar en lugar de borrar.
- **Archivos:** modificar `backend/prisma/schema.prisma`.
- **Dependencias:** F1-02.
- **Resultado esperado:** catálogos normalizados y editables por el Administrador.
- **Criterios de terminado:**
  - Códigos y nombres únicos por catálogo.
  - Las FK de catálogo usan `onDelete: Restrict`.
- **Pruebas:** M: `prisma validate`.

### F1-04 · Esquema Prisma: reportes y ciclo de vida

- **Descripción:**
  - `enum ReportStatus { RECIBIDO, ASIGNADO, EN_PROCESO, EN_ESPERA, RESUELTO, CERRADO, RECHAZADO }`.
  - `Report`:
    - Identificación: `folio` único (`UH-AAAAMMDD-####`), título, descripción, `status`.
    - Relaciones con personas y catálogos: `requesterId`, `categoryId`, `locationId`, `suggestedPriorityId`, `priorityId`, `leadAreaId`, `assigneeId?`.
    - Reincidencia: `relatedReportId?` (CF-05).
    - Anulación: `isVoided`, `voidReason`, `voidedById` (CF-04).
    - Fechas: `firstResponseAt`, `waitingSince`, `resolvedAt`, `closedAt`.
    - Cierre: `closedAutomatically` (CF-01), `resolutionSummary`.
  - `ReportArea`: áreas colaboradoras (CF-03).
  - `ReportStatusHistory`: `fromStatus`, `toStatus`, `changedById`, `actorRole`, `comment`, `createdAt`.
  - `ReportNote`: `authorId`, `content`, `isInternal`.
  - `ReportAttachment`: `originalName`, `mimeType`, `sizeBytes`, `storageKey`, `uploadedById`.
  - `FolioCounter`: `date` como PK y `lastValue`, para generar folios sin colisiones.
- **Archivos:** modificar `backend/prisma/schema.prisma`.
- **Dependencias:** F1-03.
- **Resultado esperado:** soporte de datos para todo el ciclo de vida, con trazabilidad completa.
- **Criterios de terminado:**
  - Índices en `status`, `requesterId`, `assigneeId`, `leadAreaId`, `createdAt` y (`locationId`, `categoryId`) para las reincidencias.
  - Ninguna relación de `Report` borra en cascada datos históricos.
- **Pruebas:** M: `prisma validate`.

### F1-05 · Esquema Prisma: notificaciones, auditoría, configuración y solicitudes

- **Descripción:**
  - `Notification`: `userId`, `type` (enum), `reportId?`, `message`, `readAt?`.
  - `AuditLog`: `actorId`, `actorRole`, `action`, `entity`, `entityId`, `before` y `after` como JSONB, `ip`, `createdAt`. Solo se inserta, nunca se actualiza.
  - `CatalogChangeRequest`: `requestedById`, `catalogType`, `payload` JSONB, `status` (PENDIENTE/APROBADA/RECHAZADA), `reviewedById`, `reviewedAt`, `reviewComment` (CF-08).
  - `SystemSetting`: clave/valor tipado. Guarda `AUTO_CLOSE_BUSINESS_DAYS=5`, `WAITING_ALERT_BUSINESS_DAYS=10` y `COORDINATOR_GLOBAL_READ`.
  - `Holiday`: fecha y descripción (D-08).
- **Archivos:** modificar `backend/prisma/schema.prisma`.
- **Dependencias:** F1-04.
- **Resultado esperado:** soporte para auditoría, notificaciones, parámetros y flujo de catálogos.
- **Criterios de terminado:**
  - Índices en `Notification(userId, readAt)` y `AuditLog(entity, entityId)` / `AuditLog(createdAt)`.
- **Pruebas:** M: `prisma validate`.

### F1-06 · Migración inicial y verificación de integridad

- **Descripción:** generar y aplicar la migración `init` y comprobar las restricciones en una base limpia.
- **Archivos:** crear `backend/prisma/migrations/<timestamp>_init/migration.sql` y `migration_lock.toml`.
- **Dependencias:** F1-02 a F1-05, F0-03.
- **Resultado esperado:** base de datos con todas las tablas, relaciones e índices.
- **Criterios de terminado:**
  - `npx prisma migrate dev --name init` y `npx prisma migrate reset` funcionan en una base vacía.
  - `npx prisma migrate deploy` funciona dentro del contenedor.
  - `npx prisma generate` actualiza el cliente.
- **Pruebas:**
  - I: script temporal que intenta borrar un `Report` referenciado o una `Category` en uso y recibe un error de FK.
  - M: `\d` en `psql` para revisar tablas, FK e índices.

### F1-07 · Datos semilla (seed) idempotentes

- **Descripción:** sembrar:
  - Las 4 áreas.
  - Las categorías: cómputo, internet, proyector, mobiliario e infraestructura, cada una con su área.
  - Edificios y ubicaciones de ejemplo.
  - Las 4 prioridades.
  - Los valores de `SystemSetting`.
  - Un usuario por rol, incluido AUDITOR y un usuario con dos roles, con contraseñas leídas de variables `SEED_*`.

  Se usa `upsert` para que el seed se pueda ejecutar varias veces.
- **Archivos:**
  - Crear `backend/prisma/seed.ts`.
  - Modificar `backend/package.json` (bloque `"prisma": { "seed": ... }`) y `backend/.env.example` (variables `SEED_*`).
- **Dependencias:** F1-06.
- **Resultado esperado:** un entorno local usable tras `npx prisma db seed`.
- **Criterios de terminado:**
  - Ejecutar el seed dos veces no duplica registros.
  - No hay contraseñas literales en el código.
- **Pruebas:**
  - I: ejecutar el seed dos veces y contar los registros por tabla.
  - M: login con cada usuario semilla, que se valida tras F2-03.

---

## 7. FASE 2 — Backend (API REST)

**Objetivo:** una API completa y documentada que aplique RBAC por rol activo, el alcance por propietario y área, la máquina de estados, la auditoría y las reglas CF-01 a CF-08.

### F2-01 · Infraestructura transversal (`common`)

- **Descripción:**
  - Filtro global de excepciones, que traduce errores de Prisma: `P2002`→409, `P2025`→404, `P2003`→409.
  - Decorador `@CurrentUser()` y tipo `AuthenticatedUser` (`id`, `activeRole`, `areaId`).
  - DTO de paginación y filtros (`page`, `limit`, `sort`) y respuesta paginada genérica.
  - `helmet` (D-05).
  - *Logger* estructurado.
  - `GET /api/health` comprueba también la BD.
  - `PrismaService` con `enableShutdownHooks`.
- **Archivos:**
  - Crear `backend/src/common/filters/prisma-exception.filter.ts`, `common/decorators/current-user.decorator.ts`, `common/dto/pagination.dto.ts`, `common/dto/paginated-response.dto.ts` y `common/types/authenticated-user.ts`.
  - Modificar `backend/src/main.ts`, `app.service.ts` y `modules/database/prisma.service.ts`.
- **Dependencias:** F0-02, F1-06.
- **Resultado esperado:** utilidades comunes que todos los módulos reutilizan (DRY).
- **Criterios de terminado:**
  - Las respuestas de error siguen un formato único `{ statusCode, message, error, path, timestamp }`.
  - `health` devuelve 503 si la BD no responde.
- **Pruebas:**
  - U: filtro con cada código de Prisma.
  - I: `health` con la BD detenida responde 503.
  - I: paginación con `limit` fuera de rango responde 400.

### F2-02 · Módulo de auditoría

- **Descripción:** `AuditService.record()` registra quién, con qué rol, qué acción, sobre qué entidad, y los valores antes y después. Debe poder ejecutarse dentro de la transacción del llamador (recibe `Prisma.TransactionClient`). Además, `GET /api/audit-logs` (solo ADMINISTRADOR) con filtros por entidad, actor y fechas.
- **Archivos:** crear en `backend/src/modules/audit/` los archivos `audit.module.ts`, `audit.service.ts`, `audit.controller.ts`, `dto/audit-query.dto.ts` y `entities/audit-log.entity.ts`.
- **Dependencias:** F2-01.
- **Resultado esperado:** un registro de auditoría uniforme para las acciones críticas: prioridad, estado, asignación, cierre, anulación, usuarios y catálogos.
- **Criterios de terminado:**
  - No existe ningún endpoint para modificar o borrar auditoría.
  - Si la operación de negocio falla, no queda registro de auditoría (misma transacción).
- **Pruebas:**
  - U: `record` serializa `before`/`after`.
  - I: TECNICO → `GET /api/audit-logs` responde 403.
  - I: un *rollback* de negocio no deja auditoría.

### F2-03 · Autenticación, sesión y perfil

- **Descripción:**
  - Login con `LocalStrategy`; el token incluye `sub`, `activeRole` y `areaId`.
  - Entrega del token según D-02.
  - `POST /api/auth/logout`.
  - `GET /api/auth/me`, que devuelve el usuario y sus roles disponibles.
  - `POST /api/auth/switch-role`, que emite un token con otro rol activo propio (CF-06).
  - `PATCH /api/auth/profile`: nombre, teléfono y área; no permite cambiar rol ni correo.
  - `PATCH /api/auth/password`.
  - Límite de intentos de login (D-05).
  - `RolesGuard` se adapta para evaluar `activeRole`.
  - Se registra `lastLoginAt` y se audita el acceso.
- **Archivos:**
  - Modificar `backend/src/modules/auth/*`, que ya existen.
  - Crear `auth/dto/switch-role.dto.ts`, `auth/dto/update-profile.dto.ts`, `auth/dto/change-password.dto.ts` y `auth/auth.service.spec.ts`.
- **Dependencias:** F0-01, F1-07, F2-01, F2-02; decisiones D-01, D-02 y D-03.
- **Resultado esperado:** sesión segura con un rol activo verificable en cada petición.
- **Criterios de terminado:**
  - Un usuario inactivo no puede iniciar sesión.
  - Solo se puede activar un rol que el usuario tenga asignado.
  - La contraseña nunca se serializa.
  - Tras N intentos fallidos se responde 429.
- **Pruebas:**
  - U: `validateUser` con un usuario activo, uno inactivo y una contraseña errónea.
  - I: login correcto e incorrecto.
  - I: `switch-role` a un rol no asignado responde 403.
  - I: un token expirado o alterado responde 401.
  - I: `PATCH /profile` con el campo `role` responde 400 (`forbidNonWhitelisted`).

### F2-04 · Administración de usuarios y áreas (M07)

- **Descripción:**
  - Corregir P-06 y P-15: solo el ADMINISTRADOR gestiona usuarios, y se usan DTOs tipados sin `any`.
  - CRUD de usuarios, asignación y retiro de roles (`UserRole`), y activación y desactivación lógicas.
  - CRUD de áreas.
  - `GET /api/users/technicians?areaId=`, de lectura, para COORDINADOR y ADMINISTRADOR; se usa al asignar reportes.
  - Todas las operaciones se auditan.
- **Archivos:**
  - Modificar `backend/src/modules/users/users.controller.ts`, `users.service.ts`, `dto/create-user.dto.ts`, `dto/update-user.dto.ts` y `entities/user.entity.ts`.
  - Crear `users/dto/assign-role.dto.ts`, `users/dto/user-query.dto.ts` y `users/users.service.spec.ts`.
  - Crear en `backend/src/modules/areas/` los archivos `areas.module.ts`, `areas.controller.ts`, `areas.service.ts` y `dto/*`.
- **Dependencias:** F2-03.
- **Resultado esperado:** el Administrador gestiona cuentas, roles y áreas; el resto de roles no tiene acceso.
- **Criterios de terminado:**
  - COORDINADOR → `POST /api/users` responde 403.
  - Un usuario desactivado no puede iniciar sesión.
  - El Administrador no puede quitarse a sí mismo el último rol ADMINISTRADOR.
  - Hay un listado paginado y filtrable por rol, área y estado.
- **Pruebas:**
  - U: correo duplicado → 409.
  - U: protección del último administrador.
  - I: CRUD completo como ADMINISTRADOR.
  - I: 403 para el resto de roles.
  - I: desactivar un usuario y luego intentar login → 401.

### F2-05 · Catálogos y solicitudes de cambio (M08, CF-08)

- **Descripción:**
  - Lectura de categorías, edificios, ubicaciones y prioridades activas para cualquier usuario autenticado.
  - CRUD y activación o desactivación solo para ADMINISTRADOR.
  - `POST /api/catalog-requests` (COORDINADOR propone).
  - `PATCH /api/catalog-requests/:id/approve|reject` (ADMINISTRADOR). Al aprobar, se aplica el cambio en la misma transacción.
  - Todo se audita.
- **Archivos:** crear en `backend/src/modules/catalogs/`:
  - `catalogs.module.ts` y `controllers/{categories,locations,buildings,priorities,catalog-requests}.controller.ts`.
  - `services/{categories,locations,buildings,priorities,catalog-requests}.service.ts`.
  - `dto/*` y pruebas `*.spec.ts`.
- **Dependencias:** F2-02, F2-03.
- **Resultado esperado:** catálogos mantenibles con el flujo de propuesta y aprobación.
- **Criterios de terminado:**
  - No se puede desactivar una categoría si es la única activa de su área.
  - Las solicitudes pendientes son visibles para el Administrador.
  - Aprobar aplica el cambio; rechazar exige comentario.
- **Pruebas:**
  - I: SOLICITANTE lista categorías → 200; SOLICITANTE crea una → 403.
  - I: COORDINADOR propone, ADMINISTRADOR aprueba y la categoría aparece.
  - U: rechazo sin comentario → 400.

### F2-06 · Reportes: registro y consulta (M02, M05)

- **Descripción:**
  - **Registro:** `POST /api/reports`:
    - El folio `UH-AAAAMMDD-####` se genera de forma transaccional con `FolioCounter`.
    - `leadAreaId` se deriva de la categoría.
    - La prioridad sugerida se guarda, pero la efectiva por defecto es MEDIA. Si la sugerida es ALTA o CRITICA, queda solo como sugerencia (RB-02).
    - Admite `relatedReportId` opcional (CF-05).
    - El estado inicial es `RECIBIDO` y se registra en el historial.
  - **Listado:** `GET /api/reports`, paginado y con filtros (estado, categoría, área, prioridad, fechas, folio). Se aplica alcance según el rol activo:
    - SOLICITANTE: solo sus reportes.
    - TECNICO: reportes asignados a él o de su área y áreas colaboradoras.
    - COORDINADOR: su área, con lectura global según D-04.
    - ADMINISTRADOR: todos.
    - AUDITOR: todos, en solo lectura.
  - **Detalle:** `GET /api/reports/:id` con historial, notas (las internas se ocultan al SOLICITANTE), adjuntos y `allowedActions` (acciones que el usuario actual puede ejecutar), para que el frontend no duplique las reglas.
  - **Reincidencias:** `GET /api/reports/recurrences?locationId&categoryId` sugiere reportes cerrados previos.
  - El alcance se aplica en una política reutilizable, `ReportAccessPolicy`.
- **Archivos:** crear en `backend/src/modules/reports/`:
  - `reports.module.ts` y `controllers/reports.controller.ts`.
  - `services/reports.service.ts` y `services/folio.service.ts`.
  - `policies/report-access.policy.ts` y `repositories/reports.repository.ts`.
  - `dto/{create-report,report-query}.dto.ts` y `entities/{report,report-detail}.entity.ts`.
  - Pruebas `*.spec.ts`.
- **Dependencias:** F2-03, F2-05; decisión D-04.
- **Resultado esperado:** los solicitantes registran reportes y cada rol consulta solo lo que le corresponde.
- **Criterios de terminado:**
  - Folio correcto y único bajo concurrencia.
  - El alcance por rol se cumple en el listado y en el detalle; fuera de alcance se responde 404, sin revelar que el recurso existe.
  - Las notas internas no aparecen para el SOLICITANTE.
- **Pruebas:**
  - U: formato de folio y cambio de día.
  - I: 20 creaciones concurrentes generan 20 folios distintos.
  - I: el solicitante A no ve el reporte del solicitante B (404).
  - I: el técnico de Sistemas no ve reportes de Mantenimiento.
  - I: una sugerencia CRITICA deja la prioridad efectiva en MEDIA.

### F2-07 · Adjuntos de reportes

- **Descripción:**
  - `POST /api/reports/:id/attachments`, con `multer` (incluido en `@nestjs/platform-express`).
  - Máximo 5 MB por archivo y 5 por reporte.
  - Solo JPG, PNG o PDF, verificando la extensión, el MIME y la firma de bytes.
  - Nombre de almacenamiento aleatorio en `UPLOADS_DIR`, que en Docker es un volumen.
  - `GET /api/reports/:id/attachments/:attachmentId` descarga el archivo tras validar `ReportAccessPolicy`.
  - Los adjuntos no se borran, salvo por el ADMINISTRADOR con auditoría.
- **Archivos:**
  - Crear `backend/src/modules/reports/services/attachments.service.ts`, `controllers/attachments.controller.ts` y `validators/file-signature.validator.ts`.
  - Modificar `backend/.env.example` (`UPLOADS_DIR`, `MAX_UPLOAD_MB`).
- **Dependencias:** F2-06.
- **Resultado esperado:** evidencia adjunta de forma segura y descargable solo por quien tiene acceso.
- **Criterios de terminado:**
  - Los archivos no válidos se rechazan con 400 o 413.
  - No es posible el *path traversal*.
  - Los archivos no se sirven como estáticos públicos.
- **Pruebas:**
  - I: PDF de 1 MB → 201.
  - I: archivo de 6 MB → 413.
  - I: `.exe` renombrado a `.png` → 400.
  - I: un usuario sin acceso al reporte intenta descargar → 404.

### F2-08 · Ciclo de vida: máquina de estados y acciones (M03, M06)

- **Descripción:** clase pura `ReportStateMachine` con una tabla declarativa de transiciones, cada una con sus roles autorizados y requisitos.

  | Desde | Hacia | Quién (rol activo) | Requisito |
  |-------|-------|--------------------|-----------|
  | RECIBIDO | ASIGNADO | Coordinador del área, Administrador | Técnico del área líder o colaboradora |
  | RECIBIDO / ASIGNADO | RECHAZADO | Coordinador, Administrador (D-10) | Motivo obligatorio |
  | ASIGNADO | EN_PROCESO | Técnico asignado, Coordinador, Administrador | Registra `firstResponseAt` |
  | EN_PROCESO | EN_ESPERA | Técnico asignado, Coordinador | Motivo obligatorio (repuestos, proveedor RB-07); registra `waitingSince` |
  | EN_ESPERA | EN_PROCESO | Técnico asignado, Coordinador | — |
  | EN_PROCESO | RESUELTO | Técnico asignado (solo área líder), Coordinador | `resolutionSummary` obligatorio |
  | RESUELTO | CERRADO | Solicitante propietario o el sistema (CF-01) | Validación o plazo vencido |
  | RESUELTO | EN_PROCESO | Solicitante propietario | Motivo del rechazo obligatorio |

  **Endpoints:**
  - `PATCH /api/reports/:id/assign` (también sirve para reasignar).
  - `PATCH /api/reports/:id/status`.
  - `PATCH /api/reports/:id/priority`: el Técnico solo puede fijar BAJA o MEDIA; ALTA y CRITICA son exclusivas de Coordinador y Administrador (RB-02, CF-02).
  - `POST /api/reports/:id/resolve`.
  - `POST /api/reports/:id/validate` con `{ accepted, comment }`.
  - `POST /api/reports/:id/reject`.
  - `POST /api/reports/:id/void`: solo ADMINISTRADOR, con motivo (CF-04).
  - `POST /api/reports/:id/notes`.
  - `PUT /api/reports/:id/areas`: áreas colaboradoras, solo COORDINADOR o ADMINISTRADOR (CF-03).

  Cada acción se ejecuta en **una transacción** que actualiza el reporte, inserta el historial, registra la auditoría y emite un evento de dominio (`report.status-changed`, `report.assigned`, etc.).

  CERRADO, RECHAZADO y los reportes anulados son terminales: no se reabren (CF-05).
- **Archivos:** crear en `backend/src/modules/reports/`:
  - `domain/report-state-machine.ts`, `domain/report-state-machine.spec.ts` y `domain/report-events.ts`.
  - `services/report-workflow.service.ts` y `controllers/report-workflow.controller.ts`.
  - `dto/{assign-report,change-status,change-priority,resolve-report,validate-resolution,void-report,create-note,set-areas}.dto.ts`.
- **Dependencias:** F2-06, F2-02; decisiones D-05 (*event emitter*) y D-10.
- **Resultado esperado:** el ciclo de vida completo se aplica en el servidor; ninguna transición inválida es posible.
- **Criterios de terminado:**
  - 100 % de las transiciones de la tabla tienen prueba U, positiva y negativa.
  - Toda transición deja historial y auditoría.
  - `allowedActions` de F2-06 se calcula con esta misma máquina, sin reglas duplicadas.
- **Pruebas:**
  - U: matriz completa de transiciones × roles.
  - I: RECIBIDO→CERRADO → 409.
  - I: un técnico sube la prioridad a CRITICA → 403.
  - I: un solicitante valida un reporte ajeno → 404.
  - I: anular sin motivo → 400.
  - I: un fallo simulado de auditoría revierte el cambio de estado.

### F2-09 · Notificaciones internas (M04)

- **Descripción:**
  - Suscriptores a los eventos de dominio de F2-08 que generan `Notification`:
    - Al solicitante: creación, asignación, cambio de estado y resolución pendiente de validar.
    - Al técnico: asignación.
    - Al coordinador: reporte nuevo en su área y alertas de F2-10.
  - `GET /api/notifications` (paginado, solo propias).
  - `GET /api/notifications/unread-count`.
  - `PATCH /api/notifications/:id/read` y `PATCH /api/notifications/read-all`.
  - Interfaz `NotificationChannel`, con implementación `InAppChannel`; el correo queda fuera del MVP (D-09).
- **Archivos:** crear en `backend/src/modules/notifications/`:
  - `notifications.module.ts`, `notifications.controller.ts` y `notifications.service.ts`.
  - `listeners/report-events.listener.ts`, `channels/notification-channel.interface.ts` y `channels/in-app.channel.ts`.
  - `dto/*` y `*.spec.ts`.
- **Dependencias:** F2-08; decisiones D-05 y D-09.
- **Resultado esperado:** cada actor recibe avisos de los eventos que le conciernen, sin acoplar el módulo de reportes al de notificaciones.
- **Criterios de terminado:**
  - Un fallo al notificar no revierte la operación de negocio; queda registrado en el log.
  - Un usuario no puede leer ni marcar notificaciones ajenas.
- **Pruebas:**
  - I: crear un reporte genera una notificación al solicitante y otra al coordinador del área.
  - I: asignar notifica al técnico.
  - I: `PATCH` sobre una notificación ajena → 404.
  - U: el *listener* tolera errores del canal.

### F2-10 · Procesos programados: cierre automático y alertas

- **Descripción:**
  - Utilidad `BusinessDaysCalculator`: cuenta de lunes a viernes, excluye los `Holiday` y es una función pura.
  - Tarea diaria que cierra los reportes en RESUELTO con más de `AUTO_CLOSE_BUSINESS_DAYS` días hábiles sin validación (`closedAutomatically=true`, actor "SISTEMA" en historial y auditoría) (CF-01).
  - Tarea diaria que alerta al coordinador por los reportes en EN_ESPERA con más de `WAITING_ALERT_BUSINESS_DAYS` días.
  - `GET /api/reports?closedAutomatically=true` para la auditoría mensual del Administrador.
  - CRUD de `Holiday` y `SystemSetting` para el ADMINISTRADOR.
- **Archivos:**
  - Crear `backend/src/modules/scheduler/scheduler.module.ts`, `scheduler/report-jobs.service.ts`, `backend/src/common/utils/business-days.ts` y `business-days.spec.ts`.
  - Crear en `backend/src/modules/settings/` los archivos `settings.module.ts`, `settings.controller.ts`, `settings.service.ts` y `dto/*`.
- **Dependencias:** F2-08, F2-09; decisiones D-05 y D-08.
- **Resultado esperado:** ningún reporte queda indefinidamente en RESUELTO, y los reportes estancados generan alertas.
- **Criterios de terminado:**
  - Las tareas son idempotentes: ejecutarlas dos veces no duplica cierres ni alertas.
  - Los umbrales se leen de `SystemSetting`, no están en el código.
- **Pruebas:**
  - U: días hábiles con fin de semana y feriado.
  - I: un reporte RESUELTO hace 6 días hábiles se cierra; uno de hace 4 días, no.
  - I: una segunda ejecución no genera alertas duplicadas.

### F2-11 · Indicadores y exportación (M09)

- **Descripción:**
  - `GET /api/indicators/summary`: totales por estado.
  - `GET /api/indicators/by-category` y `GET /api/indicators/by-area`.
  - `GET /api/indicators/times`: promedio de primera respuesta (`firstResponseAt - createdAt`) y de resolución (`resolvedAt - createdAt`), por prioridad.
  - `GET /api/indicators/recurrences`: ubicación + categoría con más de un reporte en el periodo.
  - `GET /api/indicators/auto-closures`.
  - `GET /api/indicators/export?type=&format=csv`: CSV generado sin dependencias.
  - Todo admite filtros por rango de fechas y área, y aplica alcance por rol: el SOLICITANTE solo ve sus totales, el TECNICO los de su área y el COORDINADOR los de su área o globales (D-04). ADMINISTRADOR y AUDITOR ven datos globales.
  - Las agregaciones se resuelven en BD (`groupBy` o `$queryRaw` parametrizado).
- **Archivos:** crear en `backend/src/modules/indicators/` los archivos `indicators.module.ts`, `indicators.controller.ts`, `indicators.service.ts`, `indicators.repository.ts`, `dto/indicator-query.dto.ts`, `utils/csv.serializer.ts` y `*.spec.ts`.
- **Dependencias:** F2-08, F2-10.
- **Resultado esperado:** métricas de gestión para coordinadores, administración y auditoría.
- **Criterios de terminado:**
  - Los resultados coinciden con un conjunto de datos de control calculado a mano.
  - Los reportes anulados se excluyen de las métricas.
  - El CSV abre correctamente en Excel (UTF-8 con BOM, separador configurable).
- **Pruebas:**
  - I: un *dataset* controlado de 10 reportes devuelve los valores esperados.
  - I: el AUDITOR accede → 200; si intenta cualquier escritura en otros módulos → 403.
  - U: el serializador CSV escapa comillas y saltos de línea.

### F2-12 · Consolidación de pruebas y documentación de la API

- **Descripción:**
  - Completar la suite I contra una BD de prueba aislada (`DATABASE_URL` de test, con `migrate reset` antes de la suite).
  - Umbral de cobertura en `jest`.
  - Revisar que todos los endpoints tengan `@ApiTags`, `@ApiBearerAuth`, DTOs y respuestas documentadas.
  - Exportar `openapi.json`, que el frontend usará como contrato.
- **Archivos:**
  - Modificar `backend/package.json` (`coverageThreshold`) y `backend/test/*.e2e-spec.ts`.
  - Crear `backend/test/utils/test-app.factory.ts`, `backend/scripts/export-openapi.ts` y `docs/openapi.json`.
- **Dependencias:** F2-01 a F2-11.
- **Resultado esperado:** backend congelado como contrato para el frontend (hito H2).
- **Criterios de terminado:**
  - `npm run test:cov` con cobertura ≥ 80 % en `auth`, `reports` (incluida la máquina de estados), `catalogs` y `users`.
  - `npm run test:e2e` en verde.
  - Swagger completo en `/api/docs`.
- **Pruebas:**
  - Ejecución completa de las suites U e I.
  - M: recorrido en Swagger con un usuario de cada rol.

---

## 8. FASE 3 — Frontend (React + Vite)

**Objetivo:** una interfaz por rol que consume el contrato `docs/openapi.json` sin reimplementar reglas de negocio. Las acciones visibles se derivan de `allowedActions`.

### F3-01 · Inicialización del proyecto frontend

- **Descripción:**
  - Crear el proyecto con Vite + React + TypeScript (`strict: true`).
  - Configurar ESLint y Prettier y las dependencias aprobadas en D-06.
  - Variables `VITE_API_URL`.
  - Proxy de Vite `/api` → `http://localhost:3000`, para trabajar con el mismo origen (D-02).
  - Organizar por funcionalidad: `src/features/*`, `src/components/ui`, `src/api`, `src/routes`, `src/context`, `src/hooks` y `src/types`.
  - Configurar Vitest y Testing Library.
- **Archivos:** crear en `frontend/` los archivos `package.json`, `vite.config.ts`, `tsconfig.json`, `.eslintrc.cjs`, `.prettierrc`, `.env.example`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/test/setup.ts` y `.nvmrc`.
- **Dependencias:** decisión D-06. Puede empezar en paralelo a F2-12, pero requiere el hito H2 para consumir datos reales.
- **Resultado esperado:** un esqueleto compilable con herramientas de calidad.
- **Criterios de terminado:**
  - `npm run dev`, `npm run build`, `npm run lint` y `npm run test` funcionan.
  - El proxy responde `GET /api/health`.
- **Pruebas:**
  - U: renderizado de `App`.
  - M: `GET /api/health` a través del proxy.

### F3-02 · Capa de acceso a la API y tipos

- **Descripción:**
  - Cliente HTTP único con interceptores: credenciales según D-02, normalización de errores al tipo `ApiError`, y en caso de 401 cerrar sesión y redirigir.
  - Servicios tipados por módulo: `authApi`, `reportsApi`, `catalogsApi`, `usersApi`, `notificationsApi`, `indicatorsApi`, `auditApi` y `settingsApi`.
  - Tipos derivados de `docs/openapi.json`.
  - *Mocks* MSW para las pruebas.
- **Archivos:** crear `frontend/src/api/http-client.ts`, `frontend/src/api/errors.ts`, `frontend/src/api/{auth,reports,catalogs,users,notifications,indicators,audit,settings}.api.ts`, `frontend/src/types/api.ts` y `frontend/src/test/msw/handlers.ts`.
- **Dependencias:** F3-01, F2-12.
- **Resultado esperado:** las vistas no hacen peticiones directas; todo pasa por servicios tipados.
- **Criterios de terminado:**
  - Sin `any` en la capa de API.
  - Errores 400, 403, 404, 409, 413 y 429 traducidos a mensajes en español.
- **Pruebas:**
  - U, con MSW: un 401 limpia la sesión.
  - U: un error 409 se mapea al mensaje correcto.

### F3-03 · Autenticación, rutas protegidas y layout por rol

- **Descripción:**
  - `AuthContext`: usuario, rol activo, `login`, `logout` y `switchRole`.
  - Página de login.
  - Selector de rol activo para usuarios con varios roles (CF-06).
  - `ProtectedRoute` y `RoleRoute`.
  - Layout con menú lateral según el rol activo.
  - Páginas 403 y 404.
  - Página "Mi perfil": edición y cambio de contraseña.
  - Sin página de registro, según D-01.
- **Archivos:** crear `frontend/src/context/AuthContext.tsx`, `frontend/src/routes/{AppRouter,ProtectedRoute,RoleRoute}.tsx`, `frontend/src/features/auth/{LoginPage,RoleSwitcher}.tsx`, `frontend/src/features/profile/ProfilePage.tsx`, `frontend/src/components/layout/{AppLayout,Sidebar,Topbar}.tsx` y `frontend/src/pages/{Forbidden,NotFound}.tsx`.
- **Dependencias:** F3-02, F2-03.
- **Resultado esperado:** cada rol entra a su panel y no puede navegar a rutas de otros roles.
- **Criterios de terminado:**
  - La sesión persiste al recargar la página (vía `/api/auth/me`).
  - Cambiar de rol actualiza el menú y la ruta.
  - Al cerrar sesión, se limpia el estado.
- **Pruebas:**
  - U: `RoleRoute` redirige a 403.
  - U: el formulario de login muestra un error con 401.
  - M: login con los 5 roles semilla y con el usuario de dos roles.

### F3-04 · Componentes de interfaz reutilizables

- **Descripción:** librería interna de componentes accesibles (etiquetas, foco, contraste):
  - `Button`, `TextField`, `Select`, `TextArea`, `FileInput`.
  - `DataTable` con paginación y orden, y `FiltersBar`.
  - `Modal` y `ConfirmDialog`.
  - `StatusBadge`, `PriorityBadge`, `Timeline`, `EmptyState`, `Spinner` y `Toast`.
- **Archivos:** crear `frontend/src/components/ui/*.tsx`, sus estilos y `*.test.tsx`.
- **Dependencias:** F3-01.
- **Resultado esperado:** interfaz consistente sin duplicar marcado entre vistas (DRY).
- **Criterios de terminado:**
  - Cada componente tiene una prueba de renderizado e interacción.
  - Son navegables por teclado.
- **Pruebas:**
  - U: `DataTable` cambia de página.
  - U: `FileInput` rechaza más de 5 MB en el cliente.
  - U: `ConfirmDialog` llama a `onConfirm`.

### F3-05 · Vistas del Solicitante

- **Descripción:**
  - **Crear reporte:** catálogos dinámicos, prioridad sugerida y adjuntos. Muestra la sugerencia de reincidencias al elegir ubicación y categoría (CF-05).
  - **Mis reportes:** filtros y paginación.
  - **Detalle:** folio, estado, línea de tiempo, notas públicas y adjuntos.
  - **Validar o rechazar la solución:** solo si `allowedActions` lo permite, con motivo obligatorio al rechazar.
- **Archivos:** crear `frontend/src/features/reports/{CreateReportPage,MyReportsPage,ReportDetailPage}.tsx`, `frontend/src/features/reports/components/{ReportForm,ReportTimeline,AttachmentList,ValidateResolutionDialog,RecurrenceHint}.tsx` y `*.test.tsx`.
- **Dependencias:** F3-03, F3-04, F2-06, F2-07, F2-08.
- **Resultado esperado:** el solicitante completa su flujo de principio a fin desde la interfaz.
- **Criterios de terminado:**
  - Tras crear un reporte se muestra el folio generado.
  - No se muestran notas internas.
  - Los botones de acción dependen solo de `allowedActions`.
- **Pruebas:**
  - U, con MSW: el formulario valida los campos obligatorios.
  - U: rechazar la solución sin motivo deshabilita el envío.
  - M: crear un reporte con una imagen y verlo en "Mis reportes".

### F3-06 · Vistas del Técnico

- **Descripción:**
  - Bandeja con los reportes asignados y de su área, filtrable por estado y prioridad.
  - Detalle con acciones según `allowedActions`: iniciar, poner en espera (con motivo), retomar, resolver (con solución), agregar nota interna o pública y cambiar prioridad a BAJA o MEDIA.
- **Archivos:** crear `frontend/src/features/technician/{TechnicianInboxPage,TechnicianReportPage}.tsx`, `frontend/src/features/reports/components/{StatusActionPanel,NoteForm,PriorityControl}.tsx` y `*.test.tsx`.
- **Dependencias:** F3-05 (reutiliza el detalle y la línea de tiempo) y F2-08.
- **Resultado esperado:** el técnico gestiona la atención sin recargar la página.
- **Criterios de terminado:**
  - Tras cada acción, el estado y la línea de tiempo se actualizan.
  - Las opciones ALTA y CRITICA no aparecen para el técnico.
- **Pruebas:**
  - U: `StatusActionPanel` muestra solo las acciones permitidas.
  - M: un reporte recorre ASIGNADO → EN_PROCESO → EN_ESPERA → EN_PROCESO → RESUELTO.

### F3-07 · Vistas del Coordinador

- **Descripción:**
  - Bandeja del área con vistas rápidas: sin asignar, en espera > 10 días y pendientes de validación.
  - Asignar y reasignar a técnicos del área.
  - Cambiar cualquier prioridad.
  - Gestionar áreas colaboradoras (CF-03).
  - Rechazar un reporte con motivo.
  - Formulario de solicitudes de cambio de catálogo y su seguimiento (CF-08).
- **Archivos:** crear `frontend/src/features/coordinator/{CoordinatorInboxPage,CatalogRequestsPage}.tsx`, `frontend/src/features/coordinator/components/{AssignTechnicianDialog,CollaboratingAreasDialog,RejectReportDialog,CatalogRequestForm}.tsx` y `*.test.tsx`.
- **Dependencias:** F3-05, F2-04, F2-05, F2-08.
- **Resultado esperado:** el coordinador distribuye la carga y supervisa su área.
- **Criterios de terminado:**
  - La asignación solo ofrece técnicos activos del área.
  - Las alertas por "En espera" son visibles en la bandeja.
- **Pruebas:**
  - U: el diálogo de asignación lista los técnicos del área.
  - M: asignar, subir a CRITICA y comprobar la entrada en el historial.

### F3-08 · Vistas del Administrador

- **Descripción:**
  - Gestión de usuarios: alta, edición, roles y activación o desactivación.
  - Gestión de áreas y catálogos.
  - Aprobación de solicitudes de catálogo.
  - Configuración: `SystemSetting` y feriados.
  - Visor de auditoría con filtros.
  - Anulación de reportes con motivo (CF-04).
  - Listado de cierres automáticos (CF-01).
- **Archivos:** crear `frontend/src/features/admin/{UsersPage,AreasPage,CatalogsPage,CatalogRequestsReviewPage,SettingsPage,AuditLogPage,AutoClosuresPage}.tsx`, `frontend/src/features/admin/components/*.tsx` y `*.test.tsx`.
- **Dependencias:** F3-04, F2-02, F2-04, F2-05, F2-10.
- **Resultado esperado:** el Administrador opera el sistema sin tocar la base de datos.
- **Criterios de terminado:**
  - Todas las acciones destructivas piden confirmación.
  - La auditoría es de solo lectura.
- **Pruebas:**
  - U: el formulario de usuario exige al menos un rol.
  - M: crear un técnico, desactivarlo y comprobar que no puede iniciar sesión.

### F3-09 · Notificaciones

- **Descripción:**
  - Campana con contador de no leídas, por *polling* cada 60 s; no hay WebSockets en el stack aprobado.
  - Lista de notificaciones con enlace al reporte.
  - Marcar como leída una o todas.
- **Archivos:** crear `frontend/src/features/notifications/{NotificationBell,NotificationsPage}.tsx`, `frontend/src/hooks/usePolling.ts` y `*.test.tsx`.
- **Dependencias:** F3-03, F2-09.
- **Resultado esperado:** cada usuario se entera de los cambios en sus reportes.
- **Criterios de terminado:**
  - El *polling* se detiene al cerrar sesión o con la pestaña oculta.
  - El contador baja al marcar como leída.
- **Pruebas:**
  - U, con temporizadores simulados: `usePolling`.
  - M: el técnico cambia el estado y el solicitante ve la notificación en 60 s o menos.

### F3-10 · Tablero de indicadores

- **Descripción:**
  - Tarjetas de totales y tablas o gráficas por estado, categoría y área.
  - Tiempos promedio por prioridad.
  - Reincidencias.
  - Filtros por fechas y área.
  - Exportación a CSV.
  - Vista de solo lectura para el AUDITOR.
- **Archivos:** crear `frontend/src/features/indicators/{IndicatorsDashboardPage}.tsx`, `frontend/src/features/indicators/components/{MetricCard,BreakdownChart,TimesTable,RecurrencesTable}.tsx` y `*.test.tsx`.
- **Dependencias:** F3-04, F2-11; decisión D-06 (gráficas).
- **Resultado esperado:** coordinadores, administración y dirección consultan las métricas.
- **Criterios de terminado:**
  - Los datos coinciden con el *dataset* de control de F2-11.
  - El CSV se descarga con nombre y fecha.
- **Pruebas:**
  - U, con MSW: el tablero renderiza los valores esperados.
  - M: exportar el CSV y abrirlo en Excel.

### F3-11 · Consolidación de pruebas del frontend

- **Descripción:** completar las pruebas de los flujos críticos (login, crear reporte, acciones de estado), fijar un umbral de cobertura y hacer una revisión básica de accesibilidad.
- **Archivos:** modificar `frontend/vite.config.ts` (cobertura) y crear o modificar `frontend/src/**/*.test.tsx`.
- **Dependencias:** F3-01 a F3-10.
- **Resultado esperado:** frontend estable y verificado (hito H3).
- **Criterios de terminado:**
  - `npm run test -- --coverage` en verde, con ≥ 70 % en `features/auth`, `features/reports` y `api`.
  - `npm run build` sin advertencias de tipos.
- **Pruebas:**
  - Suite completa.
  - M: navegación por rol con teclado.

---

## 9. FASE 4 — Integración, pruebas y despliegue

**Objetivo:** el sistema completo en contenedores, endurecido, validado de extremo a extremo y documentado para un piloto.

### F4-01 · Integración frontend–backend en local

- **Descripción:**
  - Ejecutar los flujos completos contra el backend real con los datos semilla.
  - Corregir las diferencias de contrato contra `openapi.json`.
  - Configurar CORS con una lista explícita de orígenes (sin `*`), aunque con el proxy no sea necesario.
  - Verificar cookies o *headers* según D-02 y los errores 413 y 429 de extremo a extremo.
- **Archivos:**
  - Modificar `backend/src/main.ts` (CORS) y `backend/.env.example`.
  - Ajustes en `frontend/src/api/*`.
  - Crear `docs/registro-integracion.md`, con las incidencias encontradas y su solución.
- **Dependencias:** H2 (F2-12) y H3 (F3-11).
- **Resultado esperado:** las dos aplicaciones funcionan juntas en local sin errores de red, CORS ni contrato.
- **Criterios de terminado:**
  - El flujo de punta a punta (crear → asignar → atender → resolver → validar → indicadores) funciona sin errores en la consola.
  - Todas las incidencias quedan cerradas.
- **Pruebas:** M: el flujo de punta a punta con los 5 roles.

### F4-02 · Docker Compose completo

- **Descripción:**
  - `docker-compose.yml` en la raíz de `unihelp/` con tres servicios:
    - `postgres`, con volumen de datos.
    - `backend`, con volumen `uploads` y `migrate deploy` al arrancar.
    - `frontend`: build de Vite servido por Nginx, con *reverse proxy* `/api` → backend, para trabajar con el mismo origen.
  - Red interna; solo Nginx expone puerto (p. ej. `8080`).
  - *Healthchecks* y `env_file`.
  - Comando opcional para ejecutar el seed.
- **Archivos:**
  - Crear `docker-compose.yml`, `.env.example` (raíz), `frontend/Dockerfile`, `frontend/nginx.conf` y `frontend/.dockerignore`.
  - Modificar `backend/Dockerfile` y `backend/docker-compose.yml`, que pasa a ser solo para desarrollo o se elimina.
- **Dependencias:** F4-01, F0-03.
- **Resultado esperado:** `docker compose up -d --build` levanta UniHelp completo en `http://localhost:8080`.
- **Criterios de terminado:**
  - Los tres contenedores están *healthy*.
  - PostgreSQL y el backend no exponen puertos al host en el perfil de producción.
  - Los datos y adjuntos persisten tras `docker compose down` y un nuevo `up`.
- **Pruebas:**
  - M: arranque en una máquina limpia siguiendo solo la documentación.
  - M: reinicio y comprobación de persistencia.

### F4-03 · Seguridad y endurecimiento

- **Descripción:**
  - HTTPS en Nginx: certificado autofirmado en local y certificado institucional en el servidor.
  - Cabeceras de seguridad: `helmet` y CSP en Nginx.
  - Política de contraseñas.
  - `JWT_SECRET` de al menos 32 caracteres, validado al arrancar.
  - Revisión de la checklist OWASP Top 10 (inyección, control de acceso, exposición de datos y subida de archivos).
  - `npm audit` en ambos paquetes.
  - Comprobación de que `.env` y `uploads/` están en `.gitignore`.
- **Archivos:**
  - Modificar `frontend/nginx.conf`, `backend/src/main.ts`, `backend/src/config/env.validation.ts` y `.gitignore`.
  - Crear `docs/seguridad-checklist.md`.
- **Dependencias:** F4-02.
- **Resultado esperado:** una configuración apta para el piloto con los riesgos conocidos documentados.
- **Criterios de terminado:**
  - Sin vulnerabilidades altas o críticas en `npm audit`, o con su justificación documentada.
  - La checklist completa.
  - HTTP redirige a HTTPS.
- **Pruebas:**
  - M: acceso por HTTP redirige a HTTPS.
  - M: manipulación del JWT → 401.
  - M: IDOR (cambiar el `id` de un reporte ajeno) → 404.
  - M: subida de un archivo malicioso → 400.

### F4-04 · Pruebas E2E por actor y por conflicto

- **Descripción:** escenarios automatizados (D-07) o checklist con evidencias.
  - **Solicitante:** crear, consultar, validar y rechazar una solución.
  - **Técnico:** atender el ciclo completo.
  - **Coordinador:** asignar, priorizar, áreas colaboradoras, rechazar y proponer catálogo.
  - **Administrador:** usuarios, catálogos, auditoría y anulación.
  - **Auditor:** solo lectura de indicadores.
  - **Conflictos:** un escenario por cada CF-01 a CF-08, por ejemplo, forzar el cierre automático ajustando `SystemSetting`.
- **Archivos:** crear `tests/e2e/` (especificaciones de Playwright o `checklist-e2e.md`) y `tests/e2e/evidencias/`.
- **Dependencias:** F4-02.
- **Resultado esperado:** todos los flujos críticos validados en el entorno contenedorizado.
- **Criterios de terminado:**
  - El 100 % de los escenarios pasa o tiene una incidencia registrada sin bloqueadores abiertos.
  - Cada CF-01 a CF-08 tiene evidencia.
- **Pruebas:** la suite E2E descrita.

### F4-05 · Pruebas no funcionales y respaldos

- **Descripción:**
  - Prueba de carga básica (D-07) que simula 500 usuarios concurrentes en las consultas principales y la creación de reportes, con un objetivo p95 inferior a 1 s en el listado.
  - Script de respaldo diario con `pg_dump` y procedimiento de restauración probado.
  - Respaldo del volumen de adjuntos.
- **Archivos:** crear `tests/load/reports.k6.js`, `scripts/backup.sh`, `scripts/restore.sh` y `docs/respaldos.md`.
- **Dependencias:** F4-02.
- **Resultado esperado:** evidencia de que se cumplen los requisitos no funcionales de escala y respaldo.
- **Criterios de terminado:**
  - Informe de carga con resultados.
  - Una restauración en una base limpia devuelve el mismo número de registros.
- **Pruebas:**
  - Ejecución de la prueba de carga.
  - Simulacro de respaldo y restauración.

### F4-06 · Documentación de usuario y de operación

- **Descripción:**
  - Guías por rol.
  - Manual de despliegue y operación: variables de entorno, actualización, respaldos y rotación del secreto JWT.
  - Manual de resolución de conflictos CF-01 a CF-08 (recomendación 4 de la matriz).
  - Actualizar `README.md` con el estado real y los comandos.
- **Archivos:** crear `docs/usuario-solicitante.md`, `docs/usuario-tecnico.md`, `docs/usuario-coordinador.md`, `docs/usuario-administrador.md`, `docs/usuario-auditor.md`, `docs/despliegue-docker.md` y `docs/operacion-conflictos.md`; modificar `README.md`.
- **Dependencias:** F4-02 a F4-04.
- **Resultado esperado:** usuarios y soporte pueden operar sin asistencia del equipo de desarrollo.
- **Criterios de terminado:**
  - Una persona ajena al equipo levanta el entorno solo con `despliegue-docker.md`.
  - Cada rol tiene su guía.
- **Pruebas:** M: prueba de claridad con un usuario no técnico y una instalación desde cero.

### F4-07 · Piloto y cierre del MVP

- **Descripción:**
  - Piloto controlado con usuarios reales de un área durante una o dos semanas.
  - Triaje de incidencias.
  - Corrección de defectos bloqueantes.
  - Versión `v1.0.0` con etiqueta git y `CHANGELOG.md`.
  - Acta de aceptación.
- **Archivos:** crear `CHANGELOG.md` y `docs/informe-piloto.md`; modificar `README.md`.
- **Dependencias:** F4-03 a F4-06.
- **Resultado esperado:** MVP aceptado (hito H4).
- **Criterios de terminado:**
  - Cero defectos críticos o altos abiertos.
  - Todos los requisitos funcionales aprobados están cubiertos (ver §10).
  - Aprobación formal.
- **Pruebas:**
  - Pruebas de aceptación de usuario (UAT).
  - Regresión E2E sobre la versión final.

---

## 10. Trazabilidad: módulos y conflictos → tareas

| Requisito | Backend | Frontend | Validación |
|-----------|---------|----------|------------|
| M01 Autenticación y perfiles | F2-03 | F3-03 | F4-04 |
| M02 Registro de reportes | F2-06, F2-07 | F3-05 | F4-04 |
| M03 Gestión y seguimiento | F2-08 | F3-06, F3-07 | F4-04 |
| M04 Notificaciones | F2-09 | F3-09 | F4-04 |
| M05 Consulta de estado | F2-06 | F3-05 a F3-07 | F4-04 |
| M06 Cierre y validación | F2-08, F2-10 | F3-05 | F4-04 |
| M07 Administración de usuarios | F2-04 | F3-08 | F4-04 |
| M08 Catálogos | F2-05 | F3-07, F3-08 | F4-04 |
| M09 Indicadores | F2-11 | F3-10 | F4-04, F4-05 |
| Auditoría (recomendación 2) | F2-02 | F3-08 | F4-04 |
| CF-01 Cierre automático | F1-05, F2-10 | F3-08 | F4-04 |
| CF-02 Prioridad Alta/Crítica | F2-08 | F3-06, F3-07 | F4-04 |
| CF-03 Visibilidad transversal | F1-04, F2-06, F2-08 | F3-07 | F4-04 |
| CF-04 Anulación, no borrado | F1-04, F2-08 | F3-08 | F4-04 |
| CF-05 Reincidencias | F1-04, F2-06, F2-11 | F3-05, F3-10 | F4-04 |
| CF-06 Roles múltiples | F1-02, F2-03 | F3-03 | F4-04 |
| CF-07 Correo institucional | F2-09 (interfaz preparada) | — | Fuera del MVP (D-09) |
| CF-08 Solicitudes de catálogo | F1-05, F2-05 | F3-07, F3-08 | F4-04 |

---

## 11. Grafo de dependencias (ruta crítica)

```mermaid
graph LR
  F0-01 --> F0-02 & F0-03
  F0-01 --> F1-02
  F1-01 --> F1-02 --> F1-03 --> F1-04 --> F1-05 --> F1-06 --> F1-07
  F0-03 --> F1-06
  F0-02 --> F2-01
  F1-06 --> F2-01 --> F2-02 --> F2-03
  F1-07 --> F2-03
  F2-03 --> F2-04 & F2-05
  F2-05 --> F2-06 --> F2-07
  F2-06 --> F2-08 --> F2-09 --> F2-10 --> F2-11 --> F2-12
  F2-12 --> F3-02
  F3-01 --> F3-02 --> F3-03
  F3-01 --> F3-04
  F3-03 & F3-04 --> F3-05 --> F3-06 & F3-07
  F3-04 --> F3-08 & F3-10
  F3-03 --> F3-09
  F3-05 & F3-06 & F3-07 & F3-08 & F3-09 & F3-10 --> F3-11
  F3-11 --> F4-01 --> F4-02 --> F4-03 & F4-04 & F4-05
  F4-02 & F4-03 & F4-04 --> F4-06
  F4-03 & F4-04 & F4-05 & F4-06 --> F4-07
```

**Ruta crítica:** F0-01 → F1-02…F1-07 → F2-01 → F2-03 → F2-05 → F2-06 → F2-08 → F2-09 → F2-10 → F2-11 → F2-12 → F3-02 → F3-03 → F3-05 → F3-11 → F4-01 → F4-02 → F4-04 → F4-06 → F4-07.

**Paralelizables:**
- F2-04 con F2-05.
- F2-07 con F2-08.
- F3-01 y F3-04 mientras se cierra la Fase 2.
- F3-06 a F3-10 entre sí.
- F4-03, F4-04 y F4-05.

---

## 12. Hitos de control (*quality gates*)

| Hito | Se alcanza al cerrar | Condición para continuar |
|------|----------------------|--------------------------|
| H0 | F0-01 a F0-03 | Build, lint y tests en verde; Docker de desarrollo operativo. |
| H1 | F1-01 a F1-07 | Modelo aprobado, migración aplicada en una BD limpia y seed idempotente. |
| H2 | F2-01 a F2-12 | API completa, cobertura ≥ 80 % en los módulos críticos y `openapi.json` congelado. |
| H3 | F3-01 a F3-11 | Interfaz por rol completa y pruebas en verde. |
| H4 | F4-01 a F4-07 | Piloto aceptado y versión `v1.0.0` etiquetada. |

Cualquier cambio de alcance tras un hito pasa por control de cambios: impacto, nueva estimación y aprobación.

---

## 13. Cronograma referencial

| Fase | Duración estimada | Tareas |
|------|-------------------|--------|
| Fase 0: Saneamiento | 0,5 semanas | 3 |
| Fase 1: Base de datos | 1,5 semanas | 7 |
| Fase 2: Backend | 4 semanas | 12 |
| Fase 3: Frontend | 3,5 semanas | 11 |
| Fase 4: Integración y despliegue | 2,5 semanas (incluye un piloto de 1 semana) | 7 |
| **Total** | **≈ 12 semanas** | **40 tareas** |

Estimación para un equipo estudiantil de 3 o 4 personas con dedicación parcial, a ajustar tras el hito H0. Se gana más tiempo paralelizando las tareas de la §11 que acortando las pruebas.

---

## 14. Riesgos del plan

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Retraso en las decisiones D-01 a D-10 | Media | Alto | Resolverlas en una única sesión antes de iniciar F1-01; cada tarea indica qué decisión la bloquea. |
| Reglas de negocio duplicadas en el frontend | Media | Medio | `allowedActions` calculado por la máquina de estados del backend (F2-08). |
| Errores de alcance por rol (IDOR) | Media | Alto | `ReportAccessPolicy` única y pruebas I de acceso cruzado en cada tarea. |
| Folios duplicados bajo concurrencia | Baja | Alto | `FolioCounter` transaccional y prueba concurrente en F2-06. |
| Cambios del modelo tras H1 | Media | Medio | Revisión formal en F1-01; los cambios posteriores, solo como nuevas migraciones. |
| Diferencias de entorno (Node 26 local frente a Node 20 en Docker) | Media | Bajo | `.nvmrc` y `engines` (F0-03). |

---

*Fin del plan de desarrollo v2.0. Pendiente de revisión y aprobación, junto con las decisiones de la §3. Una vez aprobado, la ejecución empezará por la tarea F0-01.*
