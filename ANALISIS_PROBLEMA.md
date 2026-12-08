# Análisis del problema — UniHelp

## 1. Problema

La institución recibe reportes de fallas (cómputo, red, proyectores, mobiliario e infraestructura) sin un registro único. Esto dificulta saber quién atiende cada caso, en qué estado está, qué se hizo y cuánto tarda en resolverse.

## 2. Objetivo

Ofrecer una aplicación web para registrar incidencias, asignarlas a un responsable, seguir su avance, conservar el historial de atención y consultar indicadores.

## 3. Actores

Solicitante, Técnico, Coordinador y Administrador. El detalle está en [`matriz_actores.md`](matriz_actores.md).

## 4. Requerimientos funcionales

| ID | Requerimiento | Criterio de aceptación |
|----|---------------|------------------------|
| RF-01 | Registro e inicio de sesión | Una persona crea su cuenta de solicitante e ingresa con correo y contraseña. |
| RF-02 | Registro de incidencias | Se captura descripción, categoría y prioridad; la incidencia nace como Pendiente. |
| RF-03 | Asignación de responsables | Coordinador o Administrador asignan un técnico activo. |
| RF-04 | Seguimiento por estados | Pendiente → Asignada → En proceso → Resuelta. |
| RF-05 | Historial de atención | Cada cambio guarda estado, autor, fecha y comentario opcional. |
| RF-06 | Indicadores y reportes | Totales por estado, categoría y prioridad, y tiempo promedio de resolución. |
| RF-07 | Administración de usuarios | El Administrador crea, edita, activa y desactiva cuentas. |

## 5. Requerimientos no funcionales

| ID | Requerimiento |
|----|---------------|
| RNF-01 | Contraseñas almacenadas con hash (bcrypt), nunca devueltas por la API. |
| RNF-02 | Autenticación con JWT; el estado y el rol de la cuenta se verifican en cada petición. |
| RNF-03 | Validación de entradas en el servidor. |
| RNF-04 | Arquitectura monolítica modular ([`PROPUESTA_ARQUITECTURA.MD`](PROPUESTA_ARQUITECTURA.MD)). |
| RNF-05 | Backend y base de datos ejecutables con Docker Compose. |

## 6. Reglas de negocio

| ID | Regla |
|----|-------|
| RN-01 | Quien se autorregistra siempre queda como Solicitante. |
| RN-02 | El Solicitante solo ve sus incidencias; el Técnico, las que tiene asignadas; Coordinador y Administrador, todas. |
| RN-03 | La descripción tiene entre 10 y 2000 caracteres. |
| RN-04 | Categorías: Hardware, Software, Red, Infraestructura, Otro. Prioridades: Baja, Media, Alta. |
| RN-05 | Solo se asigna a técnicos activos y solo mientras la incidencia no esté resuelta. |
| RN-06 | Solo el técnico responsable avanza el estado, un paso a la vez. |
| RN-07 | Los usuarios no se borran: se desactivan y pierden el acceso de inmediato. |
| RN-08 | Solo el Administrador crea y edita usuarios. |

## 7. Alcance

**Incluido:** RF-01 a RF-07.

**Fuera de esta versión** (previsto en la matriz de actores y el plan):

- Estados Recibido, En espera, Cerrado y Rechazado. Esta versión usa los cuatro estados de las funcionalidades esperadas.
- Prioridad Crítica y su autorización especial.
- Validación de la solución por el solicitante y cierre automático.
- Adjuntos, notificaciones, catálogos editables y auditoría.
- Rol Auditor, roles múltiples y áreas colaboradoras.
