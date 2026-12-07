-- =====================================================================
-- Biblioteca de Física — base de datos (PostgreSQL)
-- Roles: alumno, profesor, ti. El acceso de los alumnos se da con el
-- código de la LICENCIA que compra cada colegio.
-- =====================================================================

-- Colegios que compraron la licencia
CREATE TABLE colegios (
id SERIAL PRIMARY KEY,
nombre VARCHAR(150) NOT NULL CHECK (TRIM(nombre) <> ''),
creado_en TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Licencias: un código por licencia; cupos = máximo de alumnos
CREATE TABLE licencias (
id SERIAL PRIMARY KEY,
colegio_id INT NOT NULL REFERENCES colegios(id) ON DELETE CASCADE,
codigo VARCHAR(30) NOT NULL,
cupos INT NOT NULL CHECK (cupos > 0),
vence DATE NOT NULL,
activa BOOLEAN NOT NULL DEFAULT TRUE,
creado_en TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX idx_licencias_codigo ON licencias (UPPER(codigo));

CREATE TABLE usuarios (
id SERIAL PRIMARY KEY,
username VARCHAR(50) NOT NULL CHECK (LENGTH(TRIM(username)) >= 3), --No permite textos vacíos ni espacios solos
email VARCHAR(255) NOT NULL CHECK (TRIM(email) <> ''),
password_hash VARCHAR(255) NOT NULL CHECK (TRIM(password_hash) <> ''), --seguridad de acceso
-- Rol y colegio
rol VARCHAR(10) NOT NULL DEFAULT 'alumno' CHECK (rol IN ('alumno', 'profesor', 'ti')),
colegio_id INT REFERENCES colegios(id) ON DELETE SET NULL,
licencia_id INT REFERENCES licencias(id) ON DELETE SET NULL,
seccion VARCHAR(20), -- ej. "3.º A" (el profesor ve solo su sección si la tiene)
desactivado BOOLEAN NOT NULL DEFAULT FALSE, -- TI puede bloquear una cuenta
intentos_fallidos INT NOT NULL DEFAULT 0 CHECK (intentos_fallidos >= 0),
bloqueado_hasta TIMESTAMP WITH TIME ZONE,    
reset_token VARCHAR(255), -- Para recuperar cuenta
reset_token_expira TIMESTAMP WITH TIME ZONE,    
-- Auditoría de fechas
creado_en TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
actualizado_en TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
ultimo_acceso TIMESTAMP WITH TIME ZONE
);

-- Evita usuarios o correos duplicados sin importar mayúsculas o minúsculas
CREATE UNIQUE INDEX idx_usuarios_username_unico ON usuarios (LOWER(username));
CREATE UNIQUE INDEX idx_usuarios_email_unico ON usuarios (LOWER(email));

-- Acelera la validación cuando el usuario hace clic en el enlace de su correo
CREATE INDEX idx_usuarios_reset_token ON usuarios (reset_token) WHERE reset_token IS NOT NULL;
CREATE INDEX idx_usuarios_colegio ON usuarios (colegio_id, rol);

-- Cada intento de cuestionario (el último de cada libro es el que cuenta)
CREATE TABLE progreso (
id SERIAL PRIMARY KEY,
usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
libro VARCHAR(20) NOT NULL,
aciertos INT NOT NULL CHECK (aciertos >= 0),
total INT NOT NULL CHECK (total > 0 AND aciertos <= total),
fecha TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_progreso_usuario ON progreso (usuario_id, libro, fecha DESC);

-- Tiempo de uso activo por día (para validar el uso de la licencia)
CREATE TABLE uso_diario (
usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
dia DATE NOT NULL,
segundos INT NOT NULL DEFAULT 0 CHECK (segundos >= 0),
sesiones INT NOT NULL DEFAULT 0 CHECK (sesiones >= 0),
PRIMARY KEY (usuario_id, dia)
);

-- Últimas acciones (abrió un libro, resolvió un cuestionario, etc.)
CREATE TABLE actividad (
id SERIAL PRIMARY KEY,
usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
tipo VARCHAR(20) NOT NULL,
texto VARCHAR(200) NOT NULL,
fecha TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_actividad_usuario ON actividad (usuario_id, fecha DESC);

-- Material extra que suben los profesores (lo ven los alumnos de su colegio)
CREATE TABLE materiales (
id SERIAL PRIMARY KEY,
profesor_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
colegio_id INT REFERENCES colegios(id) ON DELETE CASCADE, -- NULL = para todos (subido por TI)
titulo VARCHAR(150) NOT NULL CHECK (TRIM(titulo) <> ''),
tema VARCHAR(20) NOT NULL,
archivo VARCHAR(255) NOT NULL,
creado_en TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Ajustes generales que maneja TI (modo mantenimiento y aviso)
CREATE TABLE configuracion (
clave VARCHAR(30) PRIMARY KEY,
valor TEXT NOT NULL DEFAULT ''
);
INSERT INTO configuracion (clave, valor) VALUES ('mantenimiento', 'no'), ('aviso', '');

-- La PRIMERA cuenta de TI se crea con: node crear-ti.js <usuario> <correo> <contraseña>
