# Plan de Desarrollo — Sistema UniHelp

**Producto:** UniHelp — Sistema de Gestión de Reportes de Soporte Institucional  
**Versión:** 1.0 (Plan de desarrollo)  
**Fecha:** 3 de diciembre de 2026  
**Estado:** Para revisión y aprobación  
**Archivo:** PLAN_DESARROLLO.md  
**Autor:** Arquitecto de Software  
**Contexto:** Basado en análisis aprobado, matriz de actores, arquitectura monolítica modular y stack tecnológico autorizado

---

## 1. Introducción

Este plan detalla las fases y tareas necesarias para desarrollar el MVP de UniHelp siguiendo la arquitectura monolítica modular aprobada y el stack tecnológico (NestJS, PostgreSQL, Prisma, React + Vite, JWT, Docker Compose).

**Orden de ejecución:**
1. Fase 1: Base de datos y backend (primero).
2. Fase 2: Frontend (posteriormente).
3. Fase 3: Integración, pruebas y despliegue (finalmente).

**Criterios generales de finalización de cada tarea:**
- El código cumple con los estándares de nomenclatura y separación de capas definidos.
- Se realizaron las pruebas indicadas y pasaron.
- La tarea fue revisada por al menos un miembro del equipo (peer review).
- No quedan comentarios críticos pendientes en el repositorio.

---

## 2. FASE 1 — Base de datos y Backend

**Objetivo:** Entregar una API REST funcional y documentada, con base de datos relacional, autenticación por JWT y los módulos de negocio principales, lista para ser consumida por el frontend.

### Tarea F1-01: Inicialización del proyecto y estructura base

**Descripción:** Crear el repositorio, configurar NestJS, TypeScript, variables de entorno, Dockerfile y docker-compose con PostgreSQL. Definir la estructura de carpetas por módulos.

**Archivos a crear o modificar:**
- `package.json`, `tsconfig.json`, `nest-cli.json`
- `.env.example`, `.env.development`
- `Dockerfile`, `docker-compose.yml`
- `src/main.ts`, `src/app.module.ts`
- `src/common/` (filtros de excepciones, interceptores, guardias)
- `src/modules/` (directorio vacío con submódulos por crear)

**Dependencias:** Ninguna.

**Resultado esperado:** Proyecto compilable, contenedores levantados con `docker-compose up`, endpoint de salud (`/health`) respondiendo.

**Criterios de finalización:**
- `npm run start:dev` inicia sin errores.
- `docker-compose up` levanta backend y PostgreSQL.
- `GET /health` retorna 200 OK.

**Pruebas:**
- Prueba manual de levantamiento de contenedores.
- Prueba de conexión a la base de datos desde el backend.

---

### Tarea F1-02: Modelo de datos y migraciones con Prisma

**Descripción:** Definir el esquema de base de datos en Prisma (usuarios, roles, reportes, estados, catálogos, adjuntos, auditoría) y generar las migraciones iniciales.

**Archivos a crear o modificar:**
- `prisma/schema.prisma`
- `prisma/migrations/` (migración inicial)
- `src/modules/database/` (servicio Prisma, módulo DatabaseModule)

**Dependencias:** F1-01.

**Resultado esperado:** Esquema de datos definido, base de datos creada con tablas y relaciones, cliente Prisma listo para usar.

**Criterios de finalización:**
- `npx prisma migrate dev` ejecuta sin errores.
- Las tablas `users`, `reports`, `categories`, `locations`, `priorities`, `report_attachments`, `audit_logs` existen en PostgreSQL.
- Relaciones entre entidades correctamente definidas.

**Pruebas:**
- Verificación directa en PostgreSQL de la existencia de tablas y claves foráneas.
- Prueba de creación de un registro de prueba vía Prisma en un script temporal.

---

### Tarea F1-03: Módulo de autenticación y autorización (JWT + RBAC)

**Descripción:** Implementar registro de usuarios, login, generación de JWT, middleware de autenticación y guardias de rol (solicitante, técnico, coordinador, administrador).

**Archivos a crear o modificar:**
- `src/modules/auth/auth.module.ts`, `auth.service.ts`, `auth.controller.ts`
- `src/modules/auth/dto/` (login.dto, register.dto, auth-response.dto)
- `src/modules/auth/strategies/` (jwt.strategy)
- `src/modules/auth/guards/` (roles.guard, auth.guard)
- `src/modules/users/users.module.ts`, `users.service.ts`, `users.controller.ts`
- `src/modules/users/entities/user.entity.ts`

**Dependencias:** F1-02.

**Resultado esperado:** Endpoints de login y registro funcionando, JWT emitido y validado, rutas protegidas por rol.

**Criterios de finalización:**
- `POST /auth/login` retorna un token válido.
- `POST /auth/register` crea un usuario con rol asignado.
- Endpoints protegidos rechazan (401/403) peticiones sin token o con rol insuficiente.

**Pruebas:**
- Prueba de login con credenciales correctas e incorrectas.
- Prueba de acceso a ruta de administrador con rol de solicitante (debe retornar 403).
- Prueba de expiración de token (opcional en MVP).

---

### Tarea F1-04: Módulo de catálogos (categorías, ubicaciones, prioridades)

**Descripción:** Implementar CRUD de catálogos de referencia utilizados al crear reportes: categorías (cómputo, internet, proyector, mobiliario, infraestructura), ubicaciones (edificios, aulas) y prioridades.

**Archivos a crear o modificar:**
- `src/modules/catalogs/catalogs.module.ts`
- `src/modules/catalogs/entities/` (category.entity, location.entity, priority.entity)
- `src/modules/catalogs/controllers/catalogs.controller.ts`
- `src/modules/catalogs/services/catalogs.service.ts`
- `src/modules/catalogs/dto/` (create-category.dto, etc.)

**Dependencias:** F1-02, F1-03 (para proteger endpoints con roles).

**Resultado esperado:** Catálogos poblados con datos iniciales y endpoints CRUD protegidos.

**Criterios de finalización:**
- `GET /catalogs/categories` retorna la lista de categorías.
- Solo administrador/coordinador puede crear/editar/eliminar catálogos (RBAC).

**Pruebas:**
- Prueba de listado de categorías.
- Prueba de creación de categoría con rol de administrador.
- Prueba de intento de creación con rol de solicitante (debe retornar 403).

---

### Tarea F1-05: Módulo de reportes — CRUD y ciclo de vida

**Descripción:** Implementar creación de reportes con folio automático, consulta, cambio de estados (Recibido → Asignado → En proceso → En espera → Resuelto → Cerrado/Rechazado), asignación a técnico/área, notas de seguimiento y adjuntos.

**Archivos a crear o modificar:**
- `src/modules/reports/reports.module.ts`
- `src/modules/reports/entities/report.entity.ts`, `report-status.entity.ts`
- `src/modules/reports/controllers/reports.controller.ts`
- `src/modules/reports/services/reports.service.ts`
- `src/modules/reports/dto/` (create-report.dto, update-report.dto, change-status.dto)
- `src/modules/reports/repositories/report.repository.ts`

**Dependencias:** F1-02, F1-03, F1-04.

**Resultado esperado:** Un solicitante puede crear un reporte; un técnico/coordinador puede cambiar su estado y asignarlo.

**Criterios de finalización:**
- `POST /reports` genera folio con formato `UH-AAAAMMDD-####`.
- `GET /reports/:id` retorna el detalle del reporte.
- Transición de estados respeta la máquina de estados definida.

**Pruebas:**
- Prueba de creación de reporte con adjunto (imagen/PDF < 5 MB).
- Prueba de cambio de estado inválido (ej. Recibido → Cerrado directamente debe fallar).
- Prueba de consulta de reportes por solicitante (solo ve los suyos).


---

### Tarea F1-06: Módulo de notificaciones internas

**Descripción:** Implementar creación y consulta de notificaciones dentro de la aplicación (creación de reporte, asignación, cambio de estado, cierre).

**Archivos a crear o modificar:**
- `src/modules/notifications/notifications.module.ts`
- `src/modules/notifications/entities/notification.entity.ts`
- `src/modules/notifications/controllers/notifications.controller.ts`
- `src/modules/notifications/services/notifications.service.ts`

**Dependencias:** F1-03, F1-05.

**Resultado esperado:** El sistema genera una notificación al crear un reporte, al asignarlo y al cambiar su estado.

**Criterios de finalización:**
- Al crear un reporte se genera automáticamente una notificación para el solicitante.
- `GET /notifications` retorna las notificaciones del usuario autenticado.

**Pruebas:**
- Prueba de generación de notificación tras creación de reporte.
- Prueba de consulta de notificaciones propias.

---

### Tarea F1-07: Módulo de indicadores y reportes de gestión

**Descripción:** Implementar endpoints de consulta de métricas: total de reportes, por estado, por categoría, tiempo promedio de respuesta, tiempo promedio de resolución, reincidencias.

**Archivos a crear o modificar:**
- `src/modules/indicators/indicators.module.ts`
- `src/modules/indicators/controllers/indicators.controller.ts`
- `src/modules/indicators/services/indicators.service.ts`

**Dependencias:** F1-02, F1-03, F1-05.

**Resultado esperado:** Endpoints de consulta de indicadores disponibles para coordinador y administrador.

**Criterios de finalización:**
- `GET /indicators/summary` retorna conteo de reportes por estado.
- `GET /indicators/by-category` retorna conteo por categoría.

**Pruebas:**
- Prueba de consulta de indicadores con datos de prueba.
- Verificación de que un solicitante no pueda acceder (403).


---

### Tarea F1-08: Módulo de administración de usuarios

**Descripción:** Implementar CRUD de usuarios, asignación de roles y áreas, desactivación de usuarios (baja lógica).

**Archivos a crear o modificar:**
- `src/modules/admin/admin.module.ts`
- `src/modules/admin/controllers/admin.controller.ts`
- `src/modules/admin/services/admin.service.ts`
- `src/modules/admin/dto/` (create-user.dto, update-user.dto)

**Dependencias:** F1-03, F1-02.

**Resultado esperado:** Administrador puede crear, editar y desactivar usuarios y asignar roles.

**Criterios de finalización:**
- `GET /admin/users` lista todos los usuarios.
- `PATCH /admin/users/:id/role` cambia el rol de un usuario.

**Pruebas:**
- Prueba de creación de usuario con rol de técnico.
- Prueba de desactivación de usuario (no se puede login después).

---

### Tarea F1-09: Documentación de API y pruebas unitarias/integración del backend

**Descripción:** Generar documentación automática con Swagger y escribir pruebas unitarias y de integración para los módulos críticos (autenticación, reportes, catálogos).

**Archivos a crear o modificar:**
- `src/swagger.config.ts` o configuración en `main.ts`
- `src/modules/**/*.spec.ts` (archivos de prueba por módulo)
- `test/` (pruebas de integración)

**Dependencias:** F1-03 a F1-08.

**Resultado esperado:** Documentación de API accesible en `/api` y al menos 80% de cobertura en módulos críticos.

**Criterios de finalización:**
- Swagger UI responde en `/api`.
- `npm run test` pasa sin errores.
- `npm run test:cov` muestra cobertura adecuada.

**Pruebas:**
- Ejecución completa de la suite de pruebas.
- Revisión de endpoints documentados en Swagger.

---

## 3. FASE 2 — Frontend

**Objetivo:** Entregar la interfaz de usuario en React + Vite, consumiendo la API del backend, con vistas diferenciadas por rol.

### Tarea F2-01: Inicialización del frontend y configuración base

**Descripción:** Crear el proyecto React con Vite, configurar Tailwind CSS (o CSS modular), Axios para llamadas HTTP, enrutamiento con React Router y variables de entorno.

**Archivos a crear o modificar:**
- `package.json`, `vite.config.ts`
- `src/main.tsx`, `src/App.tsx`
- `src/router/` (rutas públicas y protegidas)
- `src/api/` (instancia de Axios con interceptor de JWT)
- `src/components/layout/` (navbar, sidebar, footer)
- `src/contexts/AuthContext.tsx`

**Dependencias:** F1-01 (backend levantado para consumir).

**Resultado esperado:** Aplicación React compilable, navegación entre rutas, contexto de autenticación funcional.

**Criterios de finalización:**
- `npm run dev` inicia el frontend en el puerto configurado.
- El interceptor de Axios adjunta el JWT a las peticiones.

**Pruebas:**
- Prueba de navegación entre rutas públicas y protegidas.
- Prueba de inclusión del token en peticiones a la API.

---

### Tarea F2-02: Vistas de autenticación (login y registro)

**Descripción:** Implementar páginas de inicio de sesión y registro de usuarios, con validación de formulario y manejo de errores.

**Archivos a crear o modificar:**
- `src/pages/Login.tsx`
- `src/pages/Register.tsx`
- `src/components/forms/LoginForm.tsx`
- `src/components/forms/RegisterForm.tsx`

**Dependencias:** F2-01, F1-03.

**Resultado esperado:** Usuario puede iniciar sesión y registrarse; el token se almacena y la sesión persiste.

**Criterios de finalización:**
- Login con credenciales válidas redirige al dashboard correspondiente al rol.
- Login con credenciales inválidas muestra mensaje de error.

**Pruebas:**
- Prueba de login exitoso y fallido.
- Prueba de registro de nuevo usuario.

---

### Tarea F2-03: Vistas del solicitante (crear y consultar reportes)

**Descripción:** Implementar formulario de creación de reporte, lista de mis reportes y detalle de un reporte con estado actual.

**Archivos a crear o modificar:**
- `src/pages/reports/CreateReport.tsx`
- `src/pages/reports/MyReports.tsx`
- `src/pages/reports/ReportDetail.tsx`
- `src/components/reports/ReportForm.tsx`
- `src/components/reports/ReportList.tsx`
- `src/components/reports/ReportStatusBadge.tsx`

**Dependencias:** F2-01, F2-02, F1-05.

**Resultado esperado:** Solicitante puede crear un reporte con adjunto y ver el historial de sus reportes.

**Criterios de finalización:**
- Formulario envía datos al endpoint `POST /reports`.
- Lista muestra solo reportes del usuario autenticado.
- Detalle muestra folio, estado, fecha y notas.

**Pruebas:**
- Prueba de creación de reporte con imagen adjunta.
- Prueba de visualización de lista vacía y con datos.

---

### Tarea F2-04: Vistas del técnico (reportes asignados y gestión de estados)

**Descripción:** Implementar panel de reportes asignados al técnico, cambio de estado y notas de seguimiento.

**Archivos a crear o modificar:**
- `src/pages/technician/AssignedReports.tsx`
- `src/pages/technician/ReportDetail.tsx`
- `src/components/technician/ReportCard.tsx`
- `src/components/technician/StatusUpdateForm.tsx`

**Dependencias:** F2-01, F2-02, F1-05.

**Resultado esperado:** Técnico ve solo sus reportes asignados y puede cambiar su estado.

**Criterios de finalización:**
- `GET /reports` filtrado por técnico asignado funciona en frontend.
- Cambio de estado actualiza la interfaz sin recargar página.

**Pruebas:**
- Prueba de cambio de estado de "Asignado" a "En proceso".
- Prueba de que un técnico no vea reportes de otros técnicos.



---

### Tarea F2-05: Vistas del coordinador (asignación, prioridad y seguimiento de área)

**Descripción:** Implementar panel de coordinador con lista de reportes de su área, asignación a técnicos, cambio de prioridad y supervisión de estados.

**Archivos a crear o modificar:**
- `src/pages/coordinator/ReportsArea.tsx`
- `src/pages/coordinator/AssignReport.tsx`
- `src/components/coordinator/ReportTable.tsx`
- `src/components/coordinator/PrioritySelector.tsx`

**Dependencias:** F2-01, F2-02, F1-05, F1-03.

**Resultado esperado:** Coordinador puede asignar reportes y modificar prioridades autorizadas.

**Criterios de finalización:**
- Tabla muestra reportes del área del coordinador.
- Asignación de técnico actualiza el reporte en la API.

**Pruebas:**
- Prueba de asignación de reporte a técnico.
- Prueba de cambio de prioridad a "Crítica".

---

### Tarea F2-06: Vistas del administrador del sistema (usuarios y catálogos)

**Descripción:** Implementar panel de administración para gestión de usuarios, roles y catálogos de referencia.

**Archivos a crear o modificar:**
- `src/pages/admin/UsersManagement.tsx`
- `src/pages/admin/CatalogsManagement.tsx`
- `src/components/admin/UserTable.tsx`
- `src/components/admin/CategoryForm.tsx`

**Dependencias:** F2-01, F2-02, F1-04, F1-08.

**Resultado esperado:** Administrador puede crear/editar usuarios y mantener catálogos.

**Criterios de finalización:**
- Lista de usuarios se muestra y permite editar rol.
- Formulario de categoría crea un nuevo registro.

**Pruebas:**
- Prueba de creación de usuario desde el panel admin.
- Prueba de creación de categoría.

---

### Tarea F2-07: Panel de notificaciones e indicadores

**Descripción:** Implementar campana de notificaciones internas y vista de indicadores para coordinador/administrador.

**Archivos a crear o modificar:**
- `src/components/NotificationBell.tsx`
- `src/pages/notifications/NotificationsList.tsx`
- `src/pages/indicators/Dashboard.tsx`
- `src/components/indicators/MetricCard.tsx`

**Dependencias:** F2-01, F1-06, F1-07.

**Resultado esperado:** Usuario ve notificaciones nuevas; coordinador ve tablero de indicadores.

**Criterios de finalización:**
- Campana muestra conteo de notificaciones no leídas.
- Dashboard muestra tarjetas con métricas.

**Pruebas:**
- Prueba de visualización de notificaciones.
- Prueba de carga del dashboard de indicadores.

---

### Tarea F2-08: Pruebas unitarias y de integración del frontend

**Descripción:** Escribir pruebas con Vitest y React Testing Library para componentes críticos y flujos de autenticación.

**Archivos a crear o modificar:**
- `src/components/**/*.test.tsx`
- `src/pages/**/*.test.tsx`
- `vitest.config.ts`

**Dependencias:** F2-01 a F2-07.

**Resultado esperado:** Suite de pruebas del frontend pasando.

**Criterios de finalización:**
- `npm run test` pasa sin errores.
- Cobertura razonable en componentes de formularios y autenticación.

**Pruebas:**
- Ejecución de pruebas automatizadas.
- Prueba manual de navegación completa por rol.



---

## 4. FASE 3 — Integración, pruebas y despliegue

**Objetivo:** Unir frontend y backend, contenerizar todo con Docker Compose, realizar pruebas de extremo a extremo y dejar el entorno listo para piloto.

### Tarea F3-01: Integración backend-frontend y ajuste de CORS

**Descripción:** Conectar el frontend con la URL del backend, configurar CORS en NestJS, manejar variables de entorno para API base y probar flujos completos.

**Archivos a crear o modificar:**
- `src/main.ts` (configuración CORS en backend)
- `.env.frontend` (VITE_API_URL)
- Ajustes en servicios de Axios del frontend

**Dependencias:** F1-01 a F1-09, F2-01 a F2-08.

**Resultado esperado:** Frontend y backend se comunican correctamente en entorno local.

**Criterios de finalización:**
- Un flujo completo (login → crear reporte → ver detalle) funciona sin errores de red o CORS.

**Pruebas:**
- Prueba de extremo a extremo: login, creación de reporte, consulta de detalle.

---

### Tarea F3-02: Configuración de Docker Compose y despliegue local

**Descripción:** Unificar backend, frontend y PostgreSQL en un solo archivo `docker-compose.yml` con redes internas y volúmenes persistentes.

**Archivos a crear o modificar:**
- `docker-compose.yml`
- `Dockerfile.backend`, `Dockerfile.frontend`
- `nginx.conf` (opcional, para servir React y hacer reverse proxy)

**Dependencias:** F3-01.

**Resultado esperado:** `docker-compose up -d` levanta toda la aplicación y es accesible desde el navegador.

**Criterios de finalización:**
- Tres contenedores levantados (backend, frontend, base de datos).
- Aplicación accesible en `http://localhost:3000` (o puerto definido).

**Pruebas:**
- Prueba de reinicio de contenedores y persistencia de datos en PostgreSQL.

---

### Tarea F3-03: Pruebas de extremo a extremo (E2E) por rol de usuario

**Descripción:** Ejecutar escenarios completos para cada actor (solicitante, técnico, coordinador, administrador) validando reglas de negocio y flujos principales.

**Archivos a crear o modificar:**
- `tests/e2e/` (scripts o checklist de pruebas)
- Evidencia de pruebas (capturas o registro)

**Dependencias:** F3-01, F3-02.

**Resultado esperado:** Todos los flujos críticos validados por rol.

**Criterios de finalización:**
- Checklist de pruebas E2E completado sin bloqueadores.
- Reglas de negocio RB-01 a RB-10 validadas manualmente.

**Pruebas:**
- Solicitante: crear reporte, ver estado, validar cierre.
- Técnico: ver asignados, cambiar estado, agregar nota.
- Coordinador: asignar reporte, cambiar prioridad.
- Administrador: crear usuario, gestionar catálogos.

---

### Tarea F3-04: Documentación de usuario y manual de operaciones

**Descripción:** Redactar guía rápida de uso por rol y manual básico de despliegue con Docker.

**Archivos a crear o modificar:**
- `docs/usuario-solicitante.md`
- `docs/usuario-tecnico.md`
- `docs/usuario-coordinador.md`
- `docs/usuario-administrador.md`
- `docs/despliegue-docker.md`

**Dependencias:** F3-01, F3-02.

**Resultado esperado:** Documentación disponible para usuarios finales y equipo de soporte.

**Criterios de finalización:**
- Cada rol tiene su guía de uso.
- Manual de despliegue permite levantar el entorno en una máquina limpia.

**Pruebas:**
- Revisión de documentación por un usuario no técnico (prueba de claridad).

---

### Tarea F3-05: Cierre del MVP y revisión final

**Descripción:** Revisar código, asegurar que no haya comentarios críticos pendientes, finalizar versiones y preparar entrega para aprobación del cliente.

**Archivos a crear o modificar:**
- `README.md` (instrucciones de instalación y uso)
- `.gitignore`
- `CHANGELOG.md` (opcional)

**Dependencias:** Todas las tareas anteriores.

**Resultado esperado:** Proyecto listo para revisión y aprobación final.

**Criterios de finalización:**
- Código compilado y probado.
- Documentación completa.
- Revisión final por el arquitecto y el equipo.

**Pruebas:**
- Revisión de código completa.
- Validación de que el MVP cumple con los requerimientos funcionales aprobados.


---

## 5. Resumen de cronograma sugerido (referencial)

| Fase | Duración estimada | Enfoque |
|------|-------------------|---------|
| Fase 1: Base de datos y backend | 4 semanas | API, modelo de datos, autenticación, módulos de negocio |
| Fase 2: Frontend | 3 semanas | Interfaces por rol, integración con API |
| Fase 3: Integración y despliegue | 2 semanas | Docker, pruebas E2E, documentación, cierre |

**Total estimado:** 9 semanas (ajustable según disponibilidad del equipo).

---

## 6. Reglas de trabajo del equipo

- No se genera código hasta que cada tarea sea revisada y su definición de "terminado" esté clara.
- Las tareas de la Fase 2 no inician hasta que la Fase 1 tenga los endpoints principales funcionales.
- Cualquier cambio de alcance debe pasar por un proceso de control de cambios antes de iniciar desarrollo.
- Se recomienda usar ramas por tarea (`feature/F1-03-auth`, etc.) y hacer merge mediante pull request.

---

*Fin del plan de desarrollo. Este documento está listo para su revisión y aprobación. Una vez aprobado, se podrá iniciar la ejecución de la Tarea F1-01.*
