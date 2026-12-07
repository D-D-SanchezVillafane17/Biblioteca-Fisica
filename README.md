# 📚 Biblioteca Digital de Física — Plataforma Educativa & Arquitectura Zero Trust

`🟢 Node.js / Express` · `🐘 PostgreSQL` · `🐳 Docker Microsegmentation` · `🛡️ ModSecurity OWASP CRS` · `🐧 CIS Benchmark (Lynis 70)` · `✨ Vibecoding + DevSecOps`



Plataforma web educativa para la gestión académica y distribución de material de Física con control de acceso basado en roles (**TI / Administrador**, **Profesor** y **Alumno**), desarrollada mediante **Vibecoding (desarrollo ágil asistido por IA)** y respaldada por una infraestructura **DevSecOps / Zero Trust** auditada bajo estándares **OWASP** y **CIS Benchmark**.

---

## 🎥 Video de Presentación

> 📂 **[Ver Galería Completa de Videos por Módulos 👉](./DEMO.md)**

*(Haz clic debajo de esta línea en el editor de GitHub ✏️ y arrastra aquí tu video `.mp4` de menos de 10 MB)*

---

## 💡 Enfoque de Desarrollo: Vibecoding + Seguridad Aplicada

El código fuente de la aplicación fue construido iterativamente bajo el paradigma de **Vibecoding**, priorizando velocidad de prototipado funcional y experiencia de usuario, para posteriormente someter tanto la aplicación como el servidor a un proceso riguroso de **endurecimiento, micro-segmentación y pruebas de intrusión defensiva**:

* **Iteración rápida de producto:** Diseño de flujos RBAC, validación por licencias institucionales y paneles administrativos en Node.js + PostgreSQL.
* **Validación y blindaje real:** Mitigación de riesgos típicos de código generado por IA mediante controles externos e internos (`bcrypt` + Salt, *Account Lockout*, WAF OWASP CRS y restricción de subidas).

---

## 🔐 Matriz de Control de Acceso (RBAC)

| Rol | Nivel de Acceso | Capacidades Principales | Método de Validación |
| :--- | :--- | :--- | :--- |
| **Administrador TI** | Total | Gestión de usuarios, auditoría de accesos, generación y control de licencias institucionales | Credenciales + Hash `bcrypt` + Token JWT |
| **Profesor** | Académico | Subida, organización y publicación de material didáctico y guías de Física (límite 20 MB) | Licencia Docente (`FIS-XXXX-XXXX`) + JWT |
| **Alumno** | Lectura | Consulta y descarga segura de recursos académicos asignados por nivel | Licencia Estudiantil + JWT |

---

## 🏗️ Arquitectura de Infraestructura y Defensa en Profundidad

El sistema está desplegado sobre **Ubuntu Server** mediante contenedores aislados en redes lógicas independientes (`frontend_net` y `backend_net` interna sin salida a internet):

```text
[ Cliente / Navegador ]
         │  HTTPS (TLS + Cabeceras OWASP)
         ▼
[ Nginx Proxy Manager ] ──► Límite de carga 20MB (Anti-DoS) + TLS Termination
         │
         ▼
[ WAF ModSecurity v3 ]  ──► OWASP Core Rule Set v4 (Bloqueo XSS / SQLi -> HTTP 403)
         │  (frontend_net)
         ▼
[ Aplicación Node.js ]  ──► API REST + JWT + Account Lockout + Bcrypt
         │  (backend_net - Red Interna Aislada)
         ▼
[ Base de Datos PostgreSQL ] ──► Sin exposición externa de puertos
```

---

## 🛡️ Controles de Ciberseguridad Implementados

### 1. Seguridad de Aplicación y Autenticación
* **Control de Acceso Basado en Roles (RBAC):** Perfiles diferenciados para **Administrador TI**, **Docente** y **Estudiante** mediante tokens **JWT** y licencias institucionales (`FIS-XXXX-XXXX`).
* **Protección de Credenciales:** Almacenamiento mediante hashing criptográfico unidireccional **`bcrypt` + Salt** único por usuario.
* **Política Anti-Fuerza Bruta (*Account Lockout*):** Bloqueo temporal automático de cuenta tras 3 intentos fallidos consecutivos registrados en base de datos.

### 2. Seguridad Perimetral y de Red (*Zero Trust*)
* **Web Application Firewall (WAF):** **ModSecurity v3 + OWASP CRS v4** activo inspeccionando tráfico HTTP/HTTPS y bloqueando inyecciones SQL (`SQLi`) y `Cross-Site Scripting (XSS)`.
* **Micro-segmentación Docker:** Separación estricta entre capa de presentación (`frontend_net`) y capa de persistencia (`backend_net` con `internal: true`).
* **Firewall UFW & Fail2Ban:** Política de denegación por defecto con principio de mínimo privilegio y bloqueo automático de intrusiones SSH.
* **Mitigación de Carga Maliciosa:** Restricción perimetral de tamaño máximo (`client_max_body_size 20M`), cabeceras `X-Content-Type-Options: nosniff`, `X-Frame-Options` y permisos sin ejecución (`644`) en almacenamiento.

### 3. Hardening y Continuidad de Negocio (DRP)
* **Auditoría CIS Benchmark:** Sistema operativo endurecido a nivel de kernel (`sysctl`), auditoría de eventos (`auditd`) y políticas PAM, alcanzando un **Hardening Index de 70** verificado con **Lynis**.
* **Respaldos Cifrados y DRP:** Copias de seguridad automatizadas cifradas con **GPG (AES-256)** y replicación hacia nodo secundario mediante túnel cifrado **WireGuard**.

---

## 🚀 Despliegue Rápido (Desarrollo Local)

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com
   cd Biblioteca-Fisica
   ```
2. **Configurar variables de entorno:**
   Crea un archivo `.env` con tus credenciales locales de PostgreSQL y clave JWT.
3. **Instalar dependencias y ejecutar:**
   ```bash
   npm install
   npm start
   ```

---

## 🔄 Retroalimentación, Lecciones Aprendidas y Roadmap de Mejora

Durante las fases de pruebas funcionales, auditoría técnica y validación con usuarios, el equipo recibió retroalimentación valiosa que permitió identificar oportunidades de evolución para futuras versiones:

* **Optimización de Flujos de Registro y Onboarding:** Simplificar el proceso de alta y asignación de licencias institucionales (`FIS-XXXX-XXXX`) para que docentes y administradores gestionen lotes completos de alumnos en un solo paso.
* **Experiencia de Usuario (UI/UX) y Búsqueda Avanzada:** Incorporar filtros dinámicos por tema de Física, nivel académico y previsualización rápida de documentos PDF sin necesidad de descarga previa.
* **Observabilidad y Monitoreo Centralizado:** Integrar paneles de métricas en tiempo real (como Prometheus + Grafana o Wazuh) para visualizar alertas del WAF ModSecurity y eventos de bloqueo de cuentas desde una interfaz unificada.
* **Pruebas Automatizadas (QA):** Ampliar la cobertura de pruebas unitarias y de integración dentro del pipeline de GitHub Actions para validar automáticamente endpoints críticos ante cada cambio.

> 💬 **¿Probaste la plataforma y tienes alguna sugerencia o encontraste algo por mejorar?**  
> ¡Tu retroalimentación es bienvenida! Puedes abrir un ticket en la pestaña **[Issues](https://github.com)** de este repositorio para compartir ideas, reportar errores o proponer mejoras para las próximas versiones.

---

## 👥 Equipo de Desarrollo (Autores)

Proyecto desarrollado de forma colaborativa por estudiantes de **Ingeniería de Sistemas e Informática**:

* **Denzhel Sanchez Villafane** — *Estudiante de Ingeniería de Sistemas e Informática* (Arquitectura e infraestructura, seguridad del servidor, desarrollo de software, *Vibecoding*, apoyo en diseño, lógica y modelo de negocio, e interés en **Informática Cuántica**).
* **Liliana Pablo Castillejo** — *Estudiante de Ingeniería de Sistemas e Informática* (Creación e implementación íntegra de la base de datos PostgreSQL, co-autoría en la infraestructura y apoyo en el diseño de la plataforma).
* **Sebastian Cuya Araujo** — *Estudiante de Ingeniería de Sistemas e Informática* (Apoyo en el diseño de interfaz y lógica de funcionamiento de la página web).
* **Renzo Farfán Huaccha** — *Estudiante de Ingeniería de Sistemas e Informática* (Apoyo en la estructuración y definición del modelo de negocio).




---

## 🙌 Agradecimientos (QA & Testing)

* Muchas gracias a **Fabio Aguero Ubillus** por su valioso apoyo como *tester* de la plataforma, realizando pruebas funcionales y de experiencia de usuario para validar el correcto funcionamiento del sistema.


