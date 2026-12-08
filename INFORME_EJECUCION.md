# Informe de ejecución — UniHelp

> Elaborado el 8 de diciembre de 2026 a partir del historial de Git y de las verificaciones de esa fecha. No es un registro escrito al momento de cada tarea.

## 1. Tareas realizadas

| Fecha | Commit | Tarea | Resultado |
|-------|--------|-------|-----------|
| 03/12 | `da19721` | Estructura inicial | Backend NestJS, Prisma, autenticación, usuarios, Docker y documentos base. |
| 05/12 | `466d0b4` | Corregir compilación y login | Dependencia `passport-local`, imports, ocultar hash, seed del administrador y plan v2.0. |
| 07/12 | `56ea434` | Corregir Docker | El backend levanta con Docker Compose; migración inicial versionada. |
| 07/12 | `103e43d` | Frontend inicial | Login, rutas por rol y gestión de usuarios. |
| 07/12 | `7b5043b` | Corregir permisos | Un coordinador ya no puede crear ni editar usuarios. |
| 07/12 | `bacaf8f` | Registro e incidencias | Autorregistro de solicitantes y alta de incidencias. |
| 07/12 | `b24ba49` | Atención de incidencias | Asignación, estados e historial. |
| 07/12 | `8b45148` | Indicadores | Panel de totales y tiempo de resolución. |
| 08/12 | `0b5431a` | Corregir acceso | Un usuario desactivado ya no conserva el acceso. Ver sección 2. |
| 08/12 | `2017297` | Mejorar interfaz | Navegación, etiquetas y estilos. |

## 2. Cambios del 8 de diciembre

**Fallo detectado en pruebas:** un usuario desactivado seguía usando la API con su token anterior.

- **Causa:** la estrategia JWT confiaba en los datos del token sin consultar la base de datos.
- **Corrección:** cada petición verifica que la cuenta esté activa y toma el rol actual.
- **Además:** se eliminó el secreto JWT por defecto (`default_secret`).
- **Interfaz:** menú de navegación, tarjetas, etiquetas en español, distintivos de estado y barras en indicadores.

## 3. Verificación

| Comprobación | Resultado |
|--------------|-----------|
| Tipos del backend | Sin errores |
| Build y lint del frontend | Sin errores |
| `GET /api/health` tras reconstruir el contenedor | OK |
| Prueba de la API: registro, login, permisos por rol, ciclo de la incidencia, historial, indicadores y desactivación | Todas las comprobaciones en verde |

La prueba de la API se ejecutó con un script temporal que no forma parte del repositorio.

## 4. Pendientes

- Revisión manual de las pantallas en el navegador.
- Pruebas automatizadas dentro del repositorio (Jest no está instalado).
- El frontend no está incluido en Docker Compose.
- Un técnico puede consultar los datos de cualquier usuario por su identificador.
- Las credenciales de desarrollo están escritas en `backend/docker-compose.yml`.
