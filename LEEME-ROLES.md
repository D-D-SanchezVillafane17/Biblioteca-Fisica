# Roles y licencias — cómo ponerlo en marcha

1. **Base de datos nueva:** borra la base anterior y crea las tablas con `database.sql`.
   (Si quieres conservar los usuarios de prueba, aplica solo las tablas y columnas nuevas.)
2. **`.env`:** copia `backend/.env.ejemplo` y agrega `JWT_SECRET` con un texto largo y al azar.
3. **Instalar y crear la primera cuenta de TI:**
   ```
   cd backend
   npm install
   node crear-ti.js admin ti@colegio.com unaClaveSegura
   node server.js
   ```
4. Abre `http://localhost:3000` (no abras los .html con doble clic: el inicio de sesión necesita el servidor).
5. Entra como TI → **Panel de TI**:
   - Licencias → registra el colegio → crea la licencia (cupos + fecha) → copia el código `FIS-XXXX-XXXX`.
   - Usuarios → "Crear profesor" (te da una contraseña temporal) o cambia el rol de una cuenta existente.
6. Los alumnos se registran con ese código. Su progreso y tiempo de uso se guardan en el servidor.

| Rol | Puede |
|---|---|
| Alumno | Inicio, aula, libros, laboratorio, misiones, material del profe. **No** ve "Mi progreso". |
| Profesor | Todo lo anterior + "Mi progreso" + Panel: reportes de sus alumnos (su colegio y su sección) y subir material. |
| TI | Todo + licencias, usuarios/roles, modo mantenimiento y aviso general. |
