# Matriz de Actores y Responsabilidades — UniHelp

**Producto:** UniHelp — Sistema de Gestión de Reportes de Soporte Institucional  
**Versión:** 1.0 (Análisis de requisitos)  
**Fecha:** 3 de diciembre de 2026  
**Estado:** Para revisión y aprobación  
**Archivo:** matriz_actores.md

---

## 1. Actores identificados

Se distinguen **actores principales** (interactúan directamente con el sistema en la operación diaria) y **actores secundarios** (tienen una relación indirecta, limitada o futura con el sistema).

### 1.1 Actores principales

| Código | Actor | Descripción |
|--------|-------|-------------|
| AC-01 | **Solicitante** | Cualquier usuario institucional (estudiante, docente o personal administrativo) que reporta una falla o solicita soporte. |
| AC-02 | **Técnico de Soporte** | Personal de las áreas de Sistemas, Infraestructura, Mantenimiento o Audiovisuales encargado de atender y resolver reportes. |
| AC-03 | **Coordinador de Área** | Jefe o responsable de un área de soporte (ej. Jefe de Sistemas, Jefe de Mantenimiento). Supervisa los reportes de su área, asigna técnicos y ajusta prioridades. |
| AC-04 | **Administrador del Sistema** | Usuario con privilegios totales. Gestiona usuarios, roles, catálogos, configuración del sistema y auditoría. |

### 1.2 Actores secundarios

| Código | Actor | Descripción |
|--------|-------|-------------|
| AS-01 | **Usuario Público / Invitado** | Persona sin cuenta institucional que solo puede consultar información pública (si aplica en versiones futuras). |
| AS-02 | **Proveedor Externo** | Empresa contratada para mantenimiento o suministro de repuestos. En la versión 1 no tiene acceso al sistema, pero se notifica por medios externos cuando un reporte requiere su intervención (regla RB-07). |
| AS-03 | **Auditor / Dirección Institucional** | Consulta indicadores y reportes de gestión para toma de decisiones, sin capacidad de modificación. |

---

## 2. Detalle por actor

Para cada actor se definen: **responsabilidades**, **operaciones que puede realizar** y **permisos que necesita** sobre los módulos del sistema.

### 2.1 AC-01 — Solicitante

**Responsabilidades:**
- Proporcionar información clara, veraz y completa al crear un reporte.
- Adjuntar evidencia (fotos o documentos) cuando sea relevante.
- Responder a solicitudes de información adicional del técnico.
- Validar la solución aplicada o rechazarla con fundamento dentro del plazo establecido.

**Operaciones que puede realizar:**
- Iniciar sesión con credenciales institucionales.
- Crear reportes (categoría, ubicación, descripción, prioridad sugerida, adjuntos).
- Consultar el listado y detalle de sus propios reportes.
- Recibir notificaciones de cambios en el estado de sus reportes.
- Validar o rechazar un reporte marcado como "Resuelto" por el técnico.
- Editar sus datos de perfil (nombre, correo, teléfono, área).

**Permisos necesarios:**
- Lectura y escritura en su propio módulo de reportes.
- Lectura de catálogos de categorías, ubicaciones y prioridades (solo lectura).
- Lectura y escritura en su perfil de usuario.
- Sin acceso a reportes de otros usuarios ni a módulos de administración.

### 2.2 AC-02 — Técnico de Soporte

**Responsabilidades:**
- Atender los reportes asignados a su área o a su persona dentro de los tiempos definidos por prioridad.
- Actualizar el estado del reporte a medida que avanza la atención (Asignado → En proceso → En espera → Resuelto).
- Agregar notas internas de seguimiento y describir la solución aplicada.
- Escalar al coordinador si requiere repuestos, apoyo de otra área o si el reporte no puede resolverse en el plazo.

**Operaciones que puede realizar:**
- Iniciar sesión con credenciales institucionales.
- Consultar reportes asignados a él o a su área (según su categoría de soporte).
- Cambiar el estado de los reportes que tiene asignados (excepto "Cerrado", que requiere validación del solicitante).
- Agregar notas internas de seguimiento.
- Marcar un reporte como "Resuelto" y describir la solución.
- Recibir notificaciones de nuevos reportes asignados o cambios de estado.

**Permisos necesarios:**
- Lectura y escritura en reportes asignados a su área o persona.
- Lectura de catálogos de referencia.
- Escritura en notas de seguimiento.
- Sin permiso para modificar prioridad "Alta" o "Crítica" (reservado a coordinador/admin).
- Sin permiso para cerrar reportes de otras áreas ni para administrar usuarios.
### 2.3 AC-03 — Coordinador de Área

**Responsabilidades:**
- Supervisar el flujo de reportes de su área y de la institución (según alcance asignado).
- Asignar y reasignar reportes a técnicos disponibles.
- Autorizar cambios de prioridad a "Alta" o "Crítica".
- Monitorear reportes en estado "En espera" por más de 10 días hábiles y generar alertas.
- Revisar indicadores de gestión de su área (volumen, tiempos, reincidencias).
- Aprobar o rechazar solicitudes de creación/modificación de catálogos de su área.

**Operaciones que puede realizar:**
- Iniciar sesión con credenciales institucionales.
- Consultar todos los reportes de su área (y, según configuración, de toda la institución).
- Asignar/reasignar reportes a técnicos de su área.
- Modificar prioridad de cualquier reporte de su área (sujeto a RB-02 para niveles Alta/Crítica).
- Cambiar el estado de reportes de su área cuando sea necesario para garantizar continuidad.
- Generar y exportar reportes e indicadores de su área.
- Recibir alertas de reportes estancados ("En espera" > 10 días).

**Permisos necesarios:**
- Lectura y escritura en reportes de su área.
- Escritura en prioridades y asignaciones de su área.
- Lectura de indicadores y módulo de reportes de su área.
- Sin permiso para administrar usuarios del sistema ni catálogos globales (solo proponer cambios).

### 2.4 AC-04 — Administrador del Sistema

**Responsabilidades:**
- Garantizar la disponibilidad, integridad y seguridad de la plataforma.
- Crear, editar y desactivar usuarios y roles.
- Mantener catálogos globales (categorías, ubicaciones, prioridades, edificios).
- Configurar parámetros del sistema (tiempos de sesión, respaldos, notificaciones por correo).
- Auditar accesos y acciones críticas realizadas en el sistema.
- Dar soporte de segundo nivel a coordinadores y técnicos.

**Operaciones que puede realizar:**
- Acceso total a todos los módulos del sistema.
- Gestión completa de usuarios, roles y permisos.
- Gestión completa de catálogos de referencia.
- Configuración de notificaciones y parámetros del sistema.
- Visualización y exportación de todos los reportes e indicadores.
- Desactivar (no borrar) reportes o usuarios por causas justificadas.
- Acceso a registros de auditoría.

**Permisos necesarios:**
- Lectura, escritura y administración en todos los módulos.
- Control total sobre seguridad, respaldos y configuración.

### 2.5 AS-01 — Usuario Público / Invitado (secundario)

**Responsabilidades:** Ninguna dentro del sistema operativo (versión 1 sin acceso).

**Operaciones que puede realizar:** Ninguna en la versión 1. En versiones futuras podría consultar una página pública de estado de servicios.

**Permisos necesarios:** Sin acceso al sistema autenticado.

### 2.6 AS-02 — Proveedor Externo (secundario)

**Responsabilidades:** Atender solicitudes de repuestos o servicios externos derivados de reportes en estado "En espera".

**Operaciones que puede realizar:** Ninguna dentro del sistema en la versión 1 (comunicación por correo o teléfono externo).

**Permisos necesarios:** Ninguno en la versión 1.

### 2.7 AS-03 — Auditor / Dirección Institucional (secundario)

**Responsabilidades:** Revisar el cumplimiento de tiempos, volumen de reportes y desempeño de las áreas de soporte.

**Operaciones que puede realizar:**
- Consultar tableros de indicadores y reportes agregados.
- Exportar reportes históricos para auditoría.

**Permisos necesarios:**
- Lectura de reportes e indicadores globales.
- Sin permiso de modificación sobre reportes, usuarios o configuración.

---

## 3. Matriz Actores × Módulos funcionales

**Leyenda:**
- `●` = Acceso total (lectura, escritura y administración según su rol)
- `○` = Lectura y escritura limitada (sobre propios datos o ámbito de su área)
- `◐` = Solo lectura
- `–` = Sin acceso

| Módulo funcional | AC-01 Solicitante | AC-02 Técnico | AC-03 Coordinador | AC-04 Admin. Sistema | AS-03 Auditor / Dirección |
|------------------|:-----------------:|:-------------:|:-----------------:|:--------------------:|:-------------------------:|
| M01. Autenticación y perfiles | ● | ● | ● | ● | ◐ |
| M02. Registro de reportes | ● | ◐ | ◐ | ● | ◐ |
| M03. Gestión y seguimiento de reportes | ○ (propios) | ● (asignados/área) | ● (área) | ● | ◐ |
| M04. Notificaciones | ● (propios) | ● (asignados) | ● (área) | ● | ◐ |
| M05. Consulta de estado y reportes | ○ (propios) | ● (asignados/área) | ● (área/global) | ● | ● |
| M06. Cierre y validación | ● (validar/rechazar propios) | ● (marcar resuelto asignados) | ◐ (supervisar) | ● | ◐ |
| M07. Administración de usuarios | – | – | – | ● | – |
| M08. Catálogos de referencia | ◐ | ◐ | ◐ (proponer) | ● | ◐ |
| M09. Indicadores y tableros | ◐ (propios) | ◐ (área) | ● (área/global) | ● | ● |

**Notas de la matriz:**
- El Solicitante tiene escritura solo sobre sus propios reportes y perfil.
- El Técnico tiene escritura sobre reportes asignados a él o a su área, pero no puede cambiar prioridades Alta/Crítica ni cerrar sin validación.
- El Coordinador tiene escritura sobre reportes de su área, incluyendo asignación y priorización autorizada.
- El Administrador del Sistema tiene acceso total a todos los módulos.
- El Auditor/Dirección tiene solo lectura sobre indicadores y reportes agregados.
---

## 4. Posibles conflictos de permisos y responsabilidades

A continuación se identifican los conflictos que deben resolverse antes de iniciar el diseño de la arquitectura. Cada uno incluye una propuesta de resolución preliminar.

| ID | Conflicto | Descripción del conflicto | Riesgo si no se resuelve | Propuesta de resolución |
|----|-----------|---------------------------|--------------------------|-------------------------|
| CF-01 | Técnico vs. cierre de reporte | El técnico puede marcar un reporte como "Resuelto" (RF-07), pero el cierre definitivo requiere validación del solicitante o tiempo automático (RB-05). Si el solicitante no valida, ¿quién supervisa el cierre automático y garantiza que no se abuse de esta regla? | Reportes que quedan en limbo o se cierran sin que el usuario esté realmente satisfecho. | El sistema cierra automáticamente tras 5 días hábiles sin respuesta del solicitante. El Administrador debe auditar mensualmente los cierres automáticos. |
| CF-02 | Asignación de prioridad Crítica/Alta | RB-02 establece que solo el coordinador o administrador pueden asignar prioridad Alta/Crítica. Sin embargo, el técnico puede cambiar estados y podría subejercer presión para elevar prioridades de forma informal. | Prioridades infladas que saturan al equipo de soporte y distorsionan indicadores. | El módulo de gestión debe bloquear la edición de prioridad Alta/Crítica para técnicos. Solo Coordinador y Administrador tienen ese campo habilitado. Se debe registrar quién cambió la prioridad y cuándo (auditoría). |
| CF-03 | Visibilidad transversal de reportes | Un reporte de "Internet" puede requerir intervención de Sistemas y de Infraestructura (cableado físico) al mismo tiempo. Si el técnico solo ve reportes de su área, puede haber duplicación o falta de coordinación. | Reportes atendidos por dos áreas sin coordinación, o reportes que caen entre dos áreas y nadie se hace responsable. | Crear el concepto de "reporte principal" y "reporte relacionado" o permitir asignación multiarea con un área líder responsable del cierre. El coordinador debe tener visibilidad global para mediar conflictos. |
| CF-04 | Eliminación vs. desactivación de reportes | No está claro quién puede eliminar un reporte erróneo o duplicado. Si se permite borrar, se pierde trazabilidad histórica. | Pérdida de evidencia para auditoría y medición de indicadores. | Prohibir el borrado físico de reportes. Solo el Administrador puede desactivar (marcar como anulado) un reporte con motivo justificado, conservando el registro en la base de datos. |
| CF-05 | Reapertura de reportes cerrados | Si un equipo falla de nuevo después de cerrado, ¿se reabre el reporte anterior o se crea uno nuevo? Reabrir puede perder el historial de solución previa; crear uno nuevo dificulta detectar reincidencias. | Dificultad para medir reincidencias por equipo y pérdida de conocimiento técnico. | Establecer que un reporte cerrado no se reabre. Si el problema reaparece, se crea un nuevo reporte vinculado al equipo/ubicación original, permitiendo rastrear reincidencias por activo. |
| CF-06 | Usuario con roles múltiples | Una persona puede ser docente (solicitante) y, al mismo tiempo, técnico de soporte en otra área. El sistema debe permitir cambiar de contexto sin perder trazabilidad. | Confusión sobre qué acciones está realizando el usuario en cada rol y posible escalada de privilegios no intencionada. | Implementar selección de rol activo al iniciar sesión o cambiar de contexto. Las acciones quedan registradas con el rol bajo el cual se ejecutaron. |
| CF-07 | Configuración de notificaciones por correo | El Administrador configura el servidor de correo institucional, pero ¿quién autoriza su uso y quién paga eventuales costos de envío masivo? | El sistema envía correos sin autorización formal de la dirección de tecnología o comunicaciones. | Establecer un proceso de configuración que requiera aprobación escrita del área de Tecnología de la Información antes de activar notificaciones masivas. |
| CF-08 | Coordinador vs. Administrador en catálogos | El Coordinador puede proponer cambios a catálogos (nuevas categorías, ubicaciones), pero solo el Administrador puede ejecutarlos. Esto puede generar cuellos de botella. | Demora en la creación de categorías necesarias para nuevos tipos de reporte. | Definir un flujo de solicitud de cambio de catálogo: el coordinador envía solicitud, el administrador la aprueba y aplica en un plazo máximo de 2 días hábiles. |

---

## 5. Recomendaciones previas al diseño de arquitectura

1. **Definir el modelo de control de acceso basado en roles (RBAC)** antes de modelar la base de datos, asegurando que cada operación esté ligada a un rol y no a un usuario específico.
2. **Establecer una tabla de auditoría** que registre quién, cuándo y qué cambió en cada reporte (especialmente cambios de prioridad, estado, asignación y cierre).
3. **Diseñar el ciclo de vida del reporte como una máquina de estados explícita**, impidiendo transiciones no permitidas (por ejemplo, de "Recibido" directamente a "Cerrado").
4. **Documentar el flujo de resolución de conflictos** (CF-01 a CF-08) en el manual de operaciones del sistema, para que coordinadores y administradores sepan cómo actuar en cada caso.

---

*Fin del documento. Este análisis de actores está listo para su revisión. Una vez aprobado, se puede proceder al diseño del modelo de datos y la arquitectura del sistema.*