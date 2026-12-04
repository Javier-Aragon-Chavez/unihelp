# Propuesta de Arquitectura — Sistema UniHelp

**Producto:** UniHelp — Sistema de Gestión de Reportes de Soporte Institucional  
**Versión:** 1.0 (Propuesta de arquitectura)  
**Fecha:** 3 de diciembre de 2026  
**Estado:** Para revisión y aprobación  
**Archivo:** PROPUESTA_ARQUITECTURA.MD  
**Autor:** Arquitecto de Software  
**Contexto:** Basado en análisis de requisitos y matriz de actores previamente aprobados

---

## 1. Contexto y consideraciones previas

Esta propuesta se fundamenta en los entregables previos:

- **Análisis del problema:** Centralizar reportes de equipos de cómputo, internet, proyectores, mobiliario e infraestructura.
- **Actores:** Solicitante, Técnico de Soporte, Coordinador de Área, Administrador del Sistema, Auditor/Dirección.
- **Reglas de negocio clave:** ciclo de vida del reporte (Recibido → Asignado → En proceso → En espera → Resuelto → Cerrado), prioridades controladas, validación del solicitante para cierre, auditoría de cambios, control de acceso por roles.

**Requerimientos no funcionales relevantes para la arquitectura:**
- Disponibilidad ≥ 99.5% en horario institucional.
- Seguridad: autenticación, control de acceso basado en roles (RBAC), HTTPS.
- Escalabilidad: 500 usuarios concurrentes y 5,000 reportes mensuales.
- Mantenibilidad: separación de capas, código documentado.
- Portabilidad: despliegue en servidores Linux con stack web estándar.

---

## 2. Alternativa 1 — Arquitectura Monolítica Modular

### 2.1 Funcionamiento general

Toda la aplicación se desarrolla como un único despliegue unitario (un solo ejecutable o paquete de despliegue) que contiene todos los módulos funcionales: autenticación, registro de reportes, gestión de estados, notificaciones, catálogos, indicadores y administración de usuarios. Los módulos están bien delimitados lógicamente dentro del código (por paquetes o namespaces), pero comparten la misma base de datos y se ejecutan en el mismo proceso de servidor. Los usuarios interactúan mediante una interfaz web que consume los servicios internos del monolito.

### 2.2 Componentes principales

| Componente | Descripción |
|------------|-------------|
| **Interfaz de usuario (UI)** | Frontend web que presenta las vistas por rol (solicitante, técnico, coordinador, admin). |
| **Capa de controladores / rutas** | Recibe peticiones HTTP, valida autenticación y autorización, y delega al módulo correspondiente. |
| **Módulo de Autenticación y Perfiles** | Gestión de usuarios, roles, inicio de sesión, recuperación de contraseña. |
| **Módulo de Reportes** | Creación, consulta, cambio de estado, asignación, cierre y validación de reportes. |
| **Módulo de Notificaciones** | Envío de notificaciones internas y opcionalmente por correo institucional. |
| **Módulo de Catálogos** | Mantenimiento de categorías, ubicaciones, prioridades y edificios. |
| **Módulo de Indicadores** | Consulta y exportación de métricas y tableros de gestión. |
| **Capa de acceso a datos (DAO / Repository)** | Acceso único a la base de datos relacional compartida. |
| **Base de datos relacional** | Almacena usuarios, reportes, estados, notas, adjuntos (metadatos), catálogos y logs de auditoría. |

### 2.3 Comunicación entre componentes

- Toda la comunicación es **intraproceso** (llamadas directas de funciones o métodos dentro del mismo proceso).
- El frontend se comunica con el backend mediante **peticiones HTTP/REST** (o vistas renderizadas por servidor).
- La base de datos es compartida por todos los módulos a través de una única conexión o pool de conexiones.
- No existe comunicación entre servicios independientes; todo residen en el mismo espacio de memoria.

### 2.4 Ventajas y desventajas

**Ventajas:**
- Desarrollo inicial más rápido y sencillo (menos componentes que desplegar y configurar).
- Depuración y pruebas simplificadas (todo está en un solo lugar).
- Despliegue sencillo: un solo artefacto, una sola base de datos.
- Menor curva de aprendizaje para estudiantes.
- Consistencia de datos garantizada por transacciones ACID en una sola base de datos.

**Desventajas:**
- Acoplamiento entre módulos: un cambio en catálogos puede afectar reportes.
- Escalado vertical limitado: para crecer hay que replicar todo el monolito, incluso si solo un módulo necesita más recursos.
- Riesgo de que el código se vuelva difícil de mantener si no se respetan los límites modulares.
- Un fallo en un módulo puede afectar la disponibilidad de toda la aplicación.

### 2.5 Complejidad de implementación

**Baja.** Es la opción más rápida de construir con un equipo pequeño y tiempo limitado. No requiere infraestructura de orquestación, service discovery, ni comunicación entre servicios distribuidos.

### 2.6 Posibilidades de crecimiento

Medio. Puede escalar verticalmente (más CPU/RAM en el servidor) y horizontalmente mediante replicación completa del monolito detrás de un balanceador de carga. Sin embargo, no permite escalar módulos individuales de forma independiente.

### 2.7 Necesidades de infraestructura

- 1 servidor web (Linux) con entorno de ejecución del lenguaje seleccionado.
- 1 base de datos relacional (PostgreSQL o MySQL).
- Almacenamiento de archivos para adjuntos (disco local o almacenamiento en la nube simple).
- Certificado SSL para HTTPS.
- Respaldos diarios de la base de datos.

---

## 3. Alternativa 2 — Arquitectura Cliente-Servidor organizada por capas

### 3.1 Funcionamiento general

El sistema se divide en capas lógicas bien definidas que se comunican entre sí de manera secuencial: capa de presentación (cliente web), capa de lógica de negocio (servidor de aplicaciones), capa de acceso a datos y capa de datos (base de datos). Cada capa tiene una responsabilidad única y solo se comunica con la capa inmediatamente inferior. El cliente es un navegador web que consume una API expuesta por el servidor. Las capas pueden residir en el mismo servidor físico o en servidores separados, pero funcionan como un conjunto integrado.

### 3.2 Componentes principales

| Componente | Descripción |
|------------|-------------|
| **Capa de Presentación (Cliente)** | Aplicación web en el navegador. Puede ser páginas renderizadas por servidor (SSR) o una SPA ligera que consume la API. |
| **Capa de Lógica de Negocio (Servidor de aplicaciones)** | Contiene los servicios de negocio: autenticación, gestión de reportes, notificaciones, validación de reglas de negocio, control de acceso por roles. |
| **Capa de Acceso a Datos** | Repositorios o DAOs que traducen operaciones de negocio a consultas SQL. |
| **Capa de Datos** | Servidor de base de datos relacional. |
| **Servidor de archivos** | Almacenamiento de adjuntos (fotos, PDFs) vinculados a reportes. |
| **Servidor de correo / notificaciones** | (Opcional) Servicio externo o interno para envío de correos institucionales. |

### 3.3 Comunicación entre componentes

- Cliente → Servidor de aplicaciones: **HTTP/REST** (JSON).
- Servidor de aplicaciones → Capa de acceso a datos: llamadas directas (métodos/functions).
- Capa de acceso a datos → Base de datos: consultas SQL mediante driver nativo.
- Servidor de aplicaciones → Servidor de archivos: I/O de sistema o protocolo FTP/S3.
- La comunicación es sincrónica y punto a punto entre capas adyacentes.

### 3.4 Ventajas y desventajas

**Ventajas:**
- Separación clara de responsabilidades: cada capa tiene un propósito definido.
- Más fácil de mantener que un monolito sin estructura, porque los cambios en la interfaz no afectan directamente la lógica de negocio.
- Permite reemplazar la capa de presentación (por ejemplo, de SSR a SPA) sin tocar el servidor de aplicaciones.
- Mayor prueba unitaria de la lógica de negocio al estar aislada de la interfaz.

**Desventajas:**
- Aún es un despliegue unitario en la práctica (aunque esté dividido en capas, generalmente se despliega junto).
- Puede haber acoplamiento entre capas si no se definen interfaces claras.
- Más complejo que un monolito modular simple debido a la definición de contratos entre capas.
- No resuelve el problema de escalar módulos individuales de forma independiente.

### 3.5 Complejidad de implementación

**Media.** Requiere disciplina arquitectónica para respetar las fronteras entre capas y definir contratos de API claros. Es adecuada para equipos estudiantes con conocimientos básicos de desarrollo web y bases de datos.

### 3.6 Posibilidades de crecimiento

Medio-Alto. Puede escalar separando el servidor de aplicaciones de la base de datos en servidores distintos. La capa de presentación puede evolucionar hacia una aplicación independiente. Sin embargo, sigue siendo difícil escalar funcionalidades específicas sin duplicar toda la aplicación.

### 3.7 Necesidades de infraestructura

- 1 o 2 servidores (uno para aplicaciones, opcionalmente otro para base de datos).
- Base de datos relacional.
- Almacenamiento de archivos.
- Certificado SSL.
- Balanceador de carga opcional si se replica el servidor de aplicaciones.


---

## 4. Alternativa 3 — Arquitectura basada en microservicios

### 4.1 Funcionamiento general

El sistema se descompone en servicios independientes y autónomos, cada uno responsable de un dominio específico (autenticación, reportes, notificaciones, catálogos, indicadores). Cada servicio tiene su propia base de datos o esquema dedicado y se comunica con los demás mediante APIs ligeras (HTTP/REST o mensajería ligera). Un API Gateway actúa como punto de entrada único para el cliente web, enrutando las peticiones al servicio correspondiente. Los servicios pueden desplegarse, escalar y actualizarse de forma independiente.

### 4.2 Componentes principales

| Componente | Descripción |
|------------|-------------|
| **Cliente web** | Interfaz de usuario (SPA) que consume el API Gateway. |
| **API Gateway** | Punto de entrada único, autenticación centralizada, enrutamiento de peticiones, rate limiting. |
| **Servicio de Autenticación y Usuarios** | Gestión de credenciales, roles, permisos, sesiones. |
| **Servicio de Reportes** | Ciclo de vida de reportes, estados, asignación, cierre, validación. |
| **Servicio de Notificaciones** | Envío de notificaciones internas y correos. |
| **Servicio de Catálogos** | Mantenimiento de categorías, ubicaciones, prioridades. |
| **Servicio de Indicadores** | Consultas agregadas, métricas, exportaciones. |
| **Bases de datos por servicio** | Cada servicio tiene su propia base de datos o esquema aislado. |
| **Bus de eventos / colas** | (Opcional) Para comunicación asíncrona entre servicios (ej. reporte resuelto → notificar). |
| **Registro y descubrimiento de servicios** | Para que los servicios se localicen entre sí en entornos dinámicos. |

### 4.3 Comunicación entre componentes

- Cliente → API Gateway: **HTTP/REST (JSON)** o WebSocket para notificaciones en tiempo real.
- API Gateway → Servicios: **HTTP/REST** o gRPC.
- Comunicación entre servicios: **HTTP/REST síncrona** o **mensajería asíncrona** (colas de eventos) para desacoplar.
- Cada servicio accede a su propia base de datos; no hay acceso directo a la BD de otro servicio.
- Patrón **Saga** o transacciones eventuales para operaciones que abarcan varios servicios (ej. cerrar reporte implica notificar al solicitante).

### 4.4 Ventajas y desventajas

**Ventajas:**
- Escalabilidad granular: se puede escalar solo el servicio de reportes si recibe más carga.
- Independientemente desplegable: cada equipo puede trabajar en su servicio sin afectar a los demás.
- Tecnología heterogénea: cada servicio puede usar el lenguaje o base de datos más adecuado.
- Resistencia a fallos: si el servicio de notificaciones cae, los reportes siguen funcionando.
- Alineado con equipos grandes y múltiples squads.

**Desventajas:**
- Alta complejidad operativa: requiere orquestación, monitoreo distribuido, registro centralizado, manejo de fallos en red.
- Complejidad de datos: consistencia eventual, consultas join entre servicios son difíciles.
- Sobrecarga de red y latencia por múltiples llamadas entre servicios.
- Difícil de justificar para un proyecto pequeño con tiempo limitado.
- Requiere devops y automatización de despliegues (CI/CD, contenedores).

### 4.5 Complejidad de implementación

**Muy alta.** No recomendada para un equipo de estudiantes con tiempo limitado. Requiere conocimientos avanzados de contenedores (Docker), orquestación (Kubernetes o similar), CI/CD, monitoreo y patrones de integración distribuida.

### 4.6 Posibilidades de crecimiento

Muy altas. Es la arquitectura más escalable y flexible a largo plazo. Permite crecimiento orgánico del sistema, múltiples equipos, y adopción gradual de nuevas tecnologías.

### 4.7 Necesidades de infraestructura

- Plataforma de contenedores (Docker).
- Orquestación (Kubernetes, Docker Swarm o similar).
- API Gateway (Kong, Nginx, Traefik, etc.).
- Service mesh opcional (Istio, Linkerd).
- Monitoreo y logs centralizados (Prometheus, Grafana, ELK stack).
- Múltiples bases de datos o esquemas isolados.
- CI/CD automatizado.


---

## 5. Matriz comparativa de alternativas

| Criterio | Monolítica Modular | Cliente-Servidor por Capas | Microservicios |
|----------|-------------------|---------------------------|----------------|
| Complejidad de implementación | Baja | Media | Muy alta |
| Tiempo de desarrollo inicial | Corto | Medio | Largo |
| Curva de aprendizaje para estudiantes | Baja | Media | Alta |
| Necesidades de infraestructura | Mínimas (1 servidor + 1 BD) | Bajas-Medias (1-2 servidores + 1 BD) | Altas (contenedores, orquestación, gateway, monitoreo) |
| Escalabilidad | Vertical / replicación completa | Separación de capas (app vs BD) | Escalado granular por servicio |
| Despliegue | Un solo artefacto | Un solo artefacto (o capas separadas) | Múltiples servicios independientes |
| Consistencia de datos | ACID (una sola BD) | ACID (una sola BD) | Eventual (múltiples BD) |
| Mantenibilidad a mediano plazo | Depende de la disciplina modular | Buena, capas claras | Alta, pero operativamente compleja |
| Adecuación para equipo estudiantil con tiempo limitado | **Muy alta** | Media | Baja |



---

## 6. Recomendación

**Arquitectura recomendada: Monolítica Modular (Alternativa 1)**

**Justificación:**

Dado que el equipo de desarrollo está compuesto por estudiantes con **tiempo limitado para desarrollar el proyecto**, la Arquitectura Monolítica Modular es la opción más adecuada por las siguientes razones:

1. **Tiempo de desarrollo más corto:** Al tener un solo artefacto y una sola base de datos, se eliminan las complejidades de comunicación entre servicios, configuración de API Gateway, service discovery y orquestación de contenedores. Esto permite enfocar el esfuerzo en implementar los requerimientos funcionales de UniHelp en lugar de en infraestructura distribuida.

2. **Curva de aprendizaje reducida:** Los estudiantes pueden concentrarse en aprender un stack tecnológico único sin necesidad de dominar Docker, Kubernetes, CI/CD avanzado, ni patrones de transacciones distribuidas (Saga).

3. **Infraestructura mínima:** Se puede desarrollar y probar en una sola máquina o servidor sencillo, lo cual es ideal para un proyecto académico con recursos limitados.

4. **Consistencia de datos simplificada:** Al compartir una única base de datos relacional, se pueden usar transacciones ACID para garantizar la integridad del ciclo de vida de los reportes y la auditoría de cambios.

5. **Escalabilidad suficiente para el alcance inicial:** El requerimiento menciona 500 usuarios concurrentes y 5,000 reportes mensuales. Una arquitectura monolítica modular bien diseñada puede atender esta carga en un servidor moderado.

**Condición de éxito:** Para que la arquitectura monolítica modular funcione a mediano plazo, el equipo debe respetar estrictamente los límites entre módulos (autenticación, reportes, notificaciones, catálogos, indicadores) y evitar acoplamientos innecesarios entre ellos.

**Evolución futura:** Si el proyecto crece más allá del alcance inicial, la separación modular realizada en la monolito servirá como base para extraer servicios independientes hacia una arquitectura de microservicios en una fase posterior.

---

## 7. Diagrama de arquitectura recomendada (Mermaid)

```mermaid
graph TB
    %% Usuarios
    S[Solicitante] -->|HTTP/REST| UI[Interfaz Web]
    T[Técnico de Soporte] -->|HTTP/REST| UI
    C[Coordinador de Área] -->|HTTP/REST| UI
    A[Administrador del Sistema] -->|HTTP/REST| UI
    
    %% Frontend
    UI -->|Peticiones HTTP| GW[Gateway / Controlador de Rutas]
    
    %% Capa de controladores
    GW -->|Ruteo por rol| AUTH[Módulo Autenticación y Perfiles]
    GW -->|Ruteo por rol| REP[Módulo de Reportes]
    GW -->|Ruteo por rol| NOT[Módulo de Notificaciones]
    GW -->|Ruteo por rol| CAT[Módulo de Catálogos]
    GW -->|Ruteo por rol| IND[Módulo de Indicadores]
    GW -->|Ruteo por rol| ADM[Módulo Administración de Usuarios]
    
    %% Capa de acceso a datos
    AUTH --> DAO[(Capa de Acceso a Datos)]
    REP --> DAO
    NOT --> DAO
    CAT --> DAO
    IND --> DAO
    ADM --> DAO
    
    %% Base de datos
    DAO --> DB[(Base de Datos Relacional Única)]
    
    %% Archivos y notificaciones
    REP --> FILE[Almacenamiento de Adjuntos]
    NOT --> MAIL[Servidor de Correo Institucional]
    
    %% Estilos
    classDef usuario fill:#e1f5fe,stroke:#01579b,stroke-width:2px;
    classDef modulo fill:#fff3e0,stroke:#e65100,stroke-width:2px;
    classDef datos fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;
    
    class S,T,C,A usuario;
    class AUTH,REP,NOT,CAT,IND,ADM,GW modulo;
    class DAO,DB,FILE,MAIL datos;
```

---

## 8. Próximos pasos una vez aprobada esta propuesta

1. **Seleccionar la pila tecnológica** (lenguaje de programación, framework web, motor de base de datos relacional).
2. **Diseñar el modelo de datos** (entidades, relaciones, restricciones) basado en los requerimientos funcionales y reglas de negocio.
3. **Definir los wireframes o mockups** de la interfaz por rol de usuario.
4. **Planificar los sprints de desarrollo** priorizando el módulo de reportes y autenticación.
5. **Configurar el entorno de desarrollo** y control de versiones (Git).

---

*Fin de la propuesta de arquitectura. Este documento está listo para revisión y aprobación. Una vez aprobado, se procederá al diseño detallado del modelo de datos y la arquitectura de software.*
