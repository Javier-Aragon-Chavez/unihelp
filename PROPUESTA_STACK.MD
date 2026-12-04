# Propuesta de Stack Tecnológico — Sistema UniHelp

**Producto:** UniHelp — Sistema de Gestión de Reportes de Soporte Institucional  
**Versión:** 1.0 (Propuesta de stack tecnológico)  
**Fecha:** 3 de diciembre de 2026  
**Estado:** Para revisión y aprobación  
**Archivo:** PROPUESTA_STACK.MD  
**Autor:** Arquitecto de Software  
**Contexto:** Arquitectura seleccionada: Monolítica Modular (ver PROPUESTA_ARQUITECTURA.MD)

---

## 1. Contexto y criterios de selección

Esta propuesta se alinea con la arquitectura monolítica modular ya aprobada y con las siguientes restricciones del proyecto:

- Equipo de desarrollo compuesto por estudiantes con tiempo limitado.
- Alcance inicial: 500 usuarios concurrentes y 5,000 reportes mensuales.
- Requerimientos no funcionales: disponibilidad ≥ 99.5% en horario institucional, seguridad RBAC, HTTPS, mantenibilidad, portabilidad en Linux.
- No se generará código hasta que este stack sea autorizado.

Criterios de evaluación utilizados:
- Curva de aprendizaje para estudiantes.
- Velocidad de desarrollo de un MVP.
- Adecuación a una arquitectura monolítica modular.
- Disponibilidad de documentación y comunidad.
- Costo de infraestructura y operación.

---

## 2. Evaluación de tecnologías

### 2.1 Backend

| Tecnología | Función | Ventajas | Desventajas | Justificación de uso |
|------------|---------|----------|-------------|----------------------|
| **Node.js con Express** | Servidor de aplicaciones y API REST. | Desarrollo muy rápido, ecosistema enorme (npm), JavaScript/TypeScript full stack, bajo consumo de recursos, fácil de aprender para estudiantes web. | Menos estructura impuesta (riesgo de código "espagueti" si no hay disciplina), manejo de errores y validación manual, no trae patrón modular incorporado. | Opción viable, pero requiere que el equipo imponga por cuenta propia la separación de módulos que pide la arquitectura monolítica modular. |
| **Node.js con NestJS** | Servidor de aplicaciones y API REST con estructura modular nativa. | TypeScript por defecto, inyección de dependencias, controladores, servicios y módulos claramente delimitados (ideal para monolito modular), Swagger automático, testing integrado, gran ecosistema de librerías. | Curva de aprendizaje media (TypeScript, decoradores, inyección de dependencias), algo más de código inicial que Express puro. | **Recomendada.** Impone la estructura modular que necesitamos sin sacrificar velocidad. Es el mejor equilibrio entre organización y rapidez para estudiantes. |
| **Spring Boot** | Servidor de aplicaciones Java y API REST. | Muy maduro, robusto, Spring Security excelente, Spring Data JPA integrado, gran comunidad empresarial. | Consumo de memoria más alto (JVM), curva de aprendizaje más alta para estudiantes sin Java, configuración más verbosa, despliegue más pesado. | Potente pero excesivo para el alcance y el perfil del equipo. Se descartaría salvo que la institución ya tenga estándar Java. |

---

### 2.2 Persistencia (Base de datos relacional)

| Tecnología | Función | Ventajas | Desventajas | Justificación de uso |
|------------|---------|----------|-------------|----------------------|
| **MySQL** | Almacenamiento transacional de usuarios, reportes, estados, catálogos y auditoría. | Muy popular, fácil de instalar y administrar, buen rendimiento en lecturas, amplio soporte en hosting compartido y en la nube. | Algunas características avanzadas limitadas comparado con PostgreSQL, manejo de JSON menos maduro, comportamiento estricto de SQL puede variar según modo. | Válida alternativa, pero ofrece menos ventajas para consultas analíticas e integridad transacional estricta. |
| **PostgreSQL** | Almacenamiento transacional de usuarios, reportes, estados, catálogos y auditoría. | ACID estricto, soporte avanzado a JSONB, excelentes características de integridad (restricciones, triggers), mejor rendimiento en consultas complejas y reportes, extensiones útiles. | Configuración inicial ligeramente más completa que MySQL, consumo de recursos un poco mayor en escritorios de desarrollo. | **Recomendada.** Garantiza integridad del ciclo de vida de los reportes (reglas RB-04, RB-05) y facilita los módulos de indicadores y auditoría. |


---

### 2.3 ORM (Mapeobjeto-relacional)

| Tecnología | Función | Ventajas | Desventajas | Justificación de uso |
|------------|---------|----------|-------------|----------------------|
| **Prisma** | Mapea modelos de datos a tablas de PostgreSQL y ofrece un cliente tipado para consultas. | Esquema claro y legible (schema.prisma), cliente autogenerado con tipado TypeScript, migraciones automáticas, excelente experiencia de desarrollador, consulta legible y segura contra inyección SQL. | Menos flexible que SQL crudo para consultas muy complejas o reportes avanzados, ecosistema más joven que Hibernate/JPA. | **Recomendada.** Encaja perfecto con NestJS + TypeScript, acelera el desarrollo y reduce errores de consulta en un equipo estudiantil. |
| **Spring Data JPA** | Mapea entidades Java a tablas relacionales mediante Hibernate. | Muy maduro, estándar en el ecosistema Java, integración total con Spring Boot, repository pattern listo para usar. | Verboso, requiere entender JPA/Hibernate (ciclo de vida de entidades, proxies), problemas de rendimiento tipo N+1 si no se conoce bien. | Solo tiene sentido si se elige Spring Boot, que ya se descartó por el perfil del equipo. |

---

### 2.4 Frontend

| Tecnología | Función | Ventajas | Desventajas | Justificación de uso |
|------------|---------|----------|-------------|----------------------|
| **React** | Interfaz de usuario (vistas por rol: solicitante, técnico, coordinador, administrador). | Ecosistema enorme, gran cantidad de componentes y tutoriales, empleabilidad elevada, Vite permite desarrollo rápido, comunidad activa. | Solo es la capa de vista (necesita librerías adicionales para enrutamiento y gestión de estado), configuración inicial requerida. | **Recomendada.** Estándar de la industria, abundante documentación para estudiantes y fácil de integrar con una API REST de NestJS. |
| **Vue 3** | Interfaz de usuario (vistas por rol). | Curva de aprendizaje muy suave, documentación excelente, progresivo (se puede adoptar por partes), buen rendimiento, menos configuración inicial que React. | Ecosistema menor que React, menos ofertas laborales locales en comparación. | Muy buena alternativa si el equipo prioriza la simplicidad absoluta sobre la empleabilidad. |
| **JavaScript (vanilla / sin framework)** | Interfaz de usuario sin librerías de frontend. | Cero dependencias, control total, no hay configuración de build. | No escala para múltiples vistas y roles, mucho código repetitivo (boilerplate), difícil de mantener, no hay enrutamiento ni manejo de estado nativo. | No recomendada para una aplicación con varios módulos y roles de usuario. |


---

### 2.5 Seguridad (Autenticación y autorización)

| Tecnología | Función | Ventajas | Desventajas | Justificación de uso |
|------------|---------|----------|-------------|----------------------|
| **JWT (JSON Web Token)** | Autenticación stateless y autorización basada en roles (RBAC). El token contiene claims (rol, id de usuario) y se envía en cada petición. | No requiere almacenar sesiones en el servidor (estadeless), estándar de la industria, fácil de implementar en NestJS con @nestjs/jwt, funciona bien con APIs REST. | Los tokens no se revocan fácilmente (requiere lista negra o refresh tokens si se necesita invalidez inmediata), tamaño del token, riesgo de XSS si se almacena en localStorage sin precauciones. | **Recomendada.** Suficiente para el alcance de UniHelp. Se almacenará en una cookie HttpOnly (si frontend y backend comparten dominio) para mitigar XSS, o en localStorage con HTTPS y buenas prácticas. |

---

### 2.6 Infraestructura y despliegue

| Tecnología | Función | Ventajas | Desventajas | Justificación de uso |
|------------|---------|----------|-------------|----------------------|
| **Docker** | Contenedorización del backend, frontend y base de datos para entornos consistentes (desarrollo, prueba, producción). | Aísla dependencias, evita el "funciona en mi máquina", fácil de compartir entre estudiantes, despliegue sencillo en cualquier servidor Linux. | Requiere aprendizaje básico de Dockerfiles y docker-compose, ligero overhead de contenedores (negligente en este caso). | **Recomendada.** Imprescindible para garantizar portabilidad y reproducibilidad con poco esfuerzo. |
| **Docker Compose** | Orquestación de múltiples contenedores (backend, frontend, PostgreSQL) como un solo servicio. | Levanta toda la aplicación con un comando, redes internas entre contenedores, variables de entorno centralizadas. | No es apto para escalado masivo automático (no es Kubernetes). | **Recomendada.** Suficiente para el alcance inicial y muy sencillo de operar. |
| **Kubernetes** | Orquestación de contenedores a gran escala. | Escalado automático, autocuración, deployments progresivos. | Complejidad operativa muy alta, curva de aprendizaje pronunciada, overhead de infraestructura, overkill para 500 usuarios. | **No justificado.** El proyecto no requiere escalado masivo ni múltiples equipos independientes. Se descartaría para esta versión. |



---

## 3. Propuesta final de stack tecnológico

| Capa | Tecnología seleccionada | Versión sugerida | Justificación breve |
|------|------------------------|------------------|---------------------|
| **Backend** | NestJS (TypeScript) | Última LTS | Estructura modular nativa, ideal para monolito modular, curva de aprendizaje manejable para estudiantes. |
| **Persistencia** | PostgreSQL | 15 o 16 | ACID estricto, integridad de datos, soporte a reportes y consultas complejas. |
| **ORM** | Prisma | Última estable | Cliente tipado TypeScript, migraciones automáticas, excelente DX para estudiantes. |
| **Frontend** | React con Vite | React 18+, Vite 5+ | Ecosistema amplio, fácil integración con API REST de NestJS, empleabilidad para estudiantes. |
| **Seguridad** | JWT (JSON Web Token) | HS256 o RS256 | Stateless, estándar de la industria, fácil de implementar en NestJS. |
| **Infraestructura** | Docker + Docker Compose | Última estable | Entornos consistentes, portabilidad en Linux, despliegue sencillo sin Kubernetes. |

---

## 4. Integración de tecnologías

Las tecnologías se integran de la siguiente manera en el flujo operativo de UniHelp:

1. **Usuario** accede al navegador y navega por la interfaz de **React (Vite)**, que consume la API REST expuesta por **NestJS**.
2. **NestJS** recibe la petición, valida el **JWT** en el middleware de autenticación, verifica los permisos de rol (RBAC) y delega al módulo correspondiente (autenticación, reportes, notificaciones, catálogos, indicadores, administración).
3. Cada módulo de NestJS usa **Prisma** como cliente de base de datos para consultar y escribir en **PostgreSQL**.
4. Los adjuntos de reportes (fotos, PDFs) se almacenan en el sistema de archivos del servidor o en un volumen de Docker, con sus metadatos registrados en PostgreSQL.
5. Todo el conjunto se despliega con **Docker Compose**: un contenedor para PostgreSQL, uno para NestJS y uno para React (servido como archivos estáticos o mediante Nginx ligero), conectados por una red interna de Docker.
6. El tráfico externo llega por **HTTPS** (certificado SSL en el servidor o reverse proxy ligero como Nginx/TRAEFIK frente a los contenedores).

---

## 5. Diagrama de integración (Mermaid)

```mermaid
graph TB
    subgraph Cliente
        UI[Frontend React + Vite]
    end

    subgraph "Servidor de aplicaciones (NestJS)"
        API[Controladores y Módulos NestJS]
        JWT[Validación JWT y RBAC]
    end

    subgraph "Capa de datos"
        PRISMA[Cliente Prisma]
        DB[(PostgreSQL)]
    end

    subgraph Infraestructura
        DC[Docker Compose]
        VOL[Volumen de archivos adjuntos]
    end

    UI -->|HTTP/REST (JSON)| API
    API -->|Validar token y rol| JWT
    JWT -->|Consultar usuario/rol| PRISMA
    API -->|Operaciones CRUD y transacciones| PRISMA
    PRISMA -->|SQL| DB
    API -->|Leer/escribir adjuntos| VOL
    
    DC -->|Orquesta contenedores| API
    DC -->|Orquesta contenedores| DB
    DC -->|Sirve archivos estáticos| UI

    classDef cliente fill:#e1f5fe,stroke:#01579b,stroke-width:2px;
    classDef backend fill:#fff3e0,stroke:#e65100,stroke-width:2px;
    classDef datos fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;
    classDef infra fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px;

    class UI cliente;
    class API,JWT backend;
    class PRISMA,DB,VOL datos;
    class DC infra;
```

---

## 6. Próximos pasos una vez autorizado este stack

1. **Configurar el repositorio** y Docker Compose (PostgreSQL + NestJS + React).
2. **Definir el modelo de datos** en Prisma (usuarios, reportes, estados, catálogos, auditoría, adjuntos).
3. **Implementar autenticación** con JWT y roles en NestJS.
4. **Desarrollar los módulos** priorizando reportes y autenticación.
5. **Configurar HTTPS** y variables de entorno para producción.

---

*Fin de la propuesta de stack tecnológico. Este documento está listo para revisión y aprobación. Una vez autorizado, se procederá al diseño del modelo de datos y al desarrollo del sistema.*