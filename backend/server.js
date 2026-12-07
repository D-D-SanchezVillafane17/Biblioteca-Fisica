/* =====================================================================
   server.js — Biblioteca de Física
   - Inicio de sesión con TOKEN firmado (el rol lo decide el servidor)
   - Roles: alumno, profesor, ti
   - Licencias por colegio (código, cupos y fecha de vencimiento)
   - Progreso, tiempo de uso y actividad guardados en la base de datos
   - Material extra que suben los profesores
   - Panel de TI: colegios, licencias, usuarios y mantenimiento
   ===================================================================== */
require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const cors = require('cors');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' })); // los archivos llegan en base64
app.use(express.static(path.join(__dirname, '../frontend')));

// carpeta donde se guardan los archivos que suben los profesores
const CARPETA_SUBIDAS = path.join(__dirname, 'uploads');
if (!fs.existsSync(CARPETA_SUBIDAS)) fs.mkdirSync(CARPETA_SUBIDAS);
app.use('/uploads', express.static(CARPETA_SUBIDAS));

// Conexión a fisica_db
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

/* ---------- TOKEN (como un JWT simple, con la librería crypto de Node) ----------
   token = datos en base64 + "." + firma HMAC. Si alguien cambia los datos
   (por ejemplo su rol), la firma ya no coincide y el servidor lo rechaza. */
const SECRETO = process.env.JWT_SECRET || 'cambia-este-secreto-en-el-env';
const HORAS_TOKEN = 8;

function crearToken(usuario) {
    const datos = { id: usuario.id, rol: usuario.rol, exp: Date.now() + HORAS_TOKEN * 3600 * 1000 };
    const cuerpo = Buffer.from(JSON.stringify(datos)).toString('base64url');
    const firma = crypto.createHmac('sha256', SECRETO).update(cuerpo).digest('base64url');
    return cuerpo + '.' + firma;
}

function leerToken(token) {
    if (!token || !token.includes('.')) return null;
    const [cuerpo, firma] = token.split('.');
    const esperada = crypto.createHmac('sha256', SECRETO).update(cuerpo).digest('base64url');
    if (firma.length !== esperada.length || !crypto.timingSafeEqual(Buffer.from(firma), Buffer.from(esperada))) return null;
    const datos = JSON.parse(Buffer.from(cuerpo, 'base64url').toString());
    if (Date.now() > datos.exp) return null;
    return datos;
}

// Datos del usuario + si la licencia de su colegio sigue vigente
const SQL_USUARIO = `
    SELECT u.id, u.username, u.email, u.rol, u.seccion, u.colegio_id, u.licencia_id, u.desactivado,
           c.nombre AS colegio,
           EXISTS (SELECT 1 FROM licencias l WHERE l.colegio_id = u.colegio_id
                   AND l.activa AND l.vence >= CURRENT_DATE) AS licencia_ok
    FROM usuarios u LEFT JOIN colegios c ON c.id = u.colegio_id
    WHERE u.id = $1`;

function datosPublicos(u) {
    return { id: u.id, username: u.username, email: u.email, rol: u.rol, seccion: u.seccion, colegio: u.colegio || null };
}

/* ---------- MIDDLEWARE: exige sesión (y, si se indica, ciertos roles) ----------
   Se vuelve a leer el usuario de la base de datos en cada pedido: así, si TI
   le cambia el rol o la licencia vence, el cambio vale al instante. */
function autenticar(...roles) {
    return async (req, res, next) => {
        const token = (req.headers.authorization || '').replace('Bearer ', '');
        const datos = leerToken(token);
        if (!datos) return res.status(401).json({ error: 'Tu sesión expiró. Vuelve a iniciar sesión.' });
        const r = await pool.query(SQL_USUARIO, [datos.id]);
        const usuario = r.rows[0];
        if (!usuario || usuario.desactivado) return res.status(401).json({ error: 'Cuenta desactivada.' });
        if (usuario.rol !== 'ti' && !usuario.licencia_ok) {
            return res.status(403).json({ error: 'La licencia de tu colegio venció. Contacta a tu colegio.' });
        }
        if (roles.length > 0 && !roles.includes(usuario.rol)) {
            return res.status(403).json({ error: 'No tienes permiso para esto.' });
        }
        req.usuario = usuario;
        next();
    };
}

async function leerConfig() {
    const r = await pool.query('SELECT clave, valor FROM configuracion');
    const config = { mantenimiento: 'no', aviso: '' };
    r.rows.forEach((f) => (config[f.clave] = f.valor));
    return config;
}

/* =====================================================================
   1. CUENTAS
   ===================================================================== */

// Registro de ALUMNOS: necesitan el código de licencia de su colegio
app.post('/registro', async (req, res) => {
    const { username, email, password, codigo } = req.body;
    if (!username || !email || !password || !codigo) {
        return res.status(400).json({ error: 'Completa todos los campos, incluido el código de tu colegio.' });
    }
    if (password.length < 6) return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    try {
        const lic = await pool.query('SELECT * FROM licencias WHERE UPPER(codigo) = UPPER($1)', [codigo.trim()]);
        const licencia = lic.rows[0];
        if (!licencia) return res.status(400).json({ error: 'El código del colegio no existe.' });
        if (!licencia.activa || new Date(licencia.vence) < new Date(new Date().toDateString())) {
            return res.status(400).json({ error: 'La licencia de ese colegio no está vigente.' });
        }
        const usados = await pool.query("SELECT COUNT(*)::int AS n FROM usuarios WHERE licencia_id = $1 AND rol = 'alumno'", [licencia.id]);
        if (usados.rows[0].n >= licencia.cupos) {
            return res.status(400).json({ error: 'La licencia de tu colegio ya no tiene cupos. Avisa a tu colegio.' });
        }
        const hash = await bcrypt.hash(password, 10);
        const result = await pool.query(
            `INSERT INTO usuarios (username, email, password_hash, rol, colegio_id, licencia_id)
             VALUES ($1, $2, $3, 'alumno', $4, $5) RETURNING id, username, email`,
            [username.trim(), email.trim(), hash, licencia.colegio_id, licencia.id]
        );
        res.status(201).json({ mensaje: 'Usuario registrado', usuario: result.rows[0] });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ error: 'El usuario o correo ya existe' });
        }
        res.status(500).json({ error: 'Error en el servidor' });
    }
});

// Inicio de sesión (con bloqueo a los 3 intentos)
app.post('/login', async (req, res) => {
    const { identificador, password } = req.body; // identificador puede ser username o email
    try {
        const result = await pool.query(
            'SELECT * FROM usuarios WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1)',
            [identificador]
        );
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Credenciales incorrectas' });
        }
        const usuario = result.rows[0];

        if (usuario.desactivado) return res.status(403).json({ error: 'Tu cuenta fue desactivada. Habla con TI de tu colegio.' });

        // Verificar si está bloqueado
        if (usuario.bloqueado_hasta && new Date() < new Date(usuario.bloqueado_hasta)) {
            return res.status(403).json({ error: 'Cuenta bloqueada temporalmente por 3 intentos fallidos. Intenta en 15 minutos.' });
        }

        const valida = await bcrypt.compare(password, usuario.password_hash);
        if (!valida) {
            const nuevosIntentos = usuario.intentos_fallidos + 1;
            if (nuevosIntentos >= 3) {
                await pool.query(
                    "UPDATE usuarios SET intentos_fallidos = $1, bloqueado_hasta = NOW() + INTERVAL '15 minutes' WHERE id = $2",
                    [nuevosIntentos, usuario.id]
                );
                return res.status(403).json({ error: '3 intentos fallidos. Cuenta bloqueada 15 minutos.' });
            }
            await pool.query('UPDATE usuarios SET intentos_fallidos = $1 WHERE id = $2', [nuevosIntentos, usuario.id]);
            return res.status(401).json({ error: `Contraseña incorrecta. Intento ${nuevosIntentos} de 3.` });
        }

        // modo mantenimiento: solo entra TI
        const config = await leerConfig();
        if (config.mantenimiento === 'si' && usuario.rol !== 'ti') {
            return res.status(503).json({ error: 'La página está en mantenimiento. Vuelve en un rato.' });
        }

        const datos = (await pool.query(SQL_USUARIO, [usuario.id])).rows[0];
        if (datos.rol !== 'ti' && !datos.licencia_ok) {
            return res.status(403).json({ error: 'La licencia de tu colegio venció. Contacta a tu colegio.' });
        }

        await pool.query(
            'UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL, ultimo_acceso = CURRENT_TIMESTAMP WHERE id = $1',
            [usuario.id]
        );
        res.json({ mensaje: 'Acceso concedido', token: crearToken(datos), usuario: datosPublicos(datos) });
    } catch (error) {
        res.status(500).json({ error: 'Error al iniciar sesión' });
    }
});

// ¿Quién soy? (el frontend lo usa para saber el rol actualizado)
app.get('/yo', autenticar(), (req, res) => res.json({ usuario: datosPublicos(req.usuario) }));

// Aviso y modo mantenimiento (público: lo lee cualquier página)
app.get('/config', async (req, res) => res.json(await leerConfig()));

/* =====================================================================
   2. PROGRESO Y USO (lo envía la página de cada usuario)
   ===================================================================== */
app.post('/progreso', autenticar(), async (req, res) => {
    const { libro, aciertos, total } = req.body;
    if (!libro || !(Number(total) > 0) || Number(aciertos) < 0 || Number(aciertos) > Number(total)) {
        return res.status(400).json({ error: 'Datos de progreso inválidos' });
    }
    await pool.query('INSERT INTO progreso (usuario_id, libro, aciertos, total) VALUES ($1, $2, $3, $4)',
        [req.usuario.id, String(libro).slice(0, 20), Number(aciertos), Number(total)]);
    res.json({ ok: true });
});

app.get('/progreso', autenticar(), async (req, res) => {
    const r = await pool.query(
        `SELECT DISTINCT ON (libro) libro, aciertos, total FROM progreso
         WHERE usuario_id = $1 ORDER BY libro, fecha DESC`, [req.usuario.id]);
    res.json(r.rows);
});

// Suma segundos de uso activo al día de hoy (máximo 120 s por envío)
app.post('/uso', autenticar(), async (req, res) => {
    const segundos = Math.max(0, Math.min(120, Math.round(Number(req.body.segundos) || 0)));
    const sesion = req.body.sesion ? 1 : 0;
    await pool.query(
        `INSERT INTO uso_diario (usuario_id, dia, segundos, sesiones) VALUES ($1, CURRENT_DATE, $2, $3)
         ON CONFLICT (usuario_id, dia) DO UPDATE
         SET segundos = uso_diario.segundos + $2, sesiones = uso_diario.sesiones + $3`,
        [req.usuario.id, segundos, sesion]);
    res.json({ ok: true });
});

app.post('/actividad', autenticar(), async (req, res) => {
    const tipo = String(req.body.tipo || '').slice(0, 20);
    const texto = String(req.body.texto || '').slice(0, 200);
    if (!tipo || !texto) return res.status(400).json({ error: 'Falta la actividad' });
    await pool.query('INSERT INTO actividad (usuario_id, tipo, texto) VALUES ($1, $2, $3)', [req.usuario.id, tipo, texto]);
    res.json({ ok: true });
});

/* =====================================================================
   3. PROFESOR (y TI): reportes de los alumnos
   ===================================================================== */
// El profesor ve los alumnos de SU colegio (y de su sección, si tiene una)
function filtroAlumnos(usuario, params) {
    if (usuario.rol === 'ti') return '';
    params.push(usuario.colegio_id);
    let filtro = ` AND u.colegio_id = $${params.length}`;
    if (usuario.seccion) {
        params.push(usuario.seccion);
        filtro += ` AND u.seccion = $${params.length}`;
    }
    return filtro;
}

app.get('/profesor/alumnos', autenticar('profesor', 'ti'), async (req, res) => {
    const params = [];
    const filtro = filtroAlumnos(req.usuario, params);
    const r = await pool.query(
        `SELECT u.id, u.username, u.email, u.seccion, u.ultimo_acceso, c.nombre AS colegio,
            COALESCE((SELECT SUM(d.segundos) FROM uso_diario d WHERE d.usuario_id = u.id), 0)::int AS segundos,
            (SELECT COUNT(*) FROM uso_diario d WHERE d.usuario_id = u.id AND d.segundos > 0)::int AS dias,
            (SELECT COUNT(DISTINCT p.libro) FROM progreso p WHERE p.usuario_id = u.id)::int AS libros,
            (SELECT ROUND(100.0 * SUM(x.aciertos) / NULLIF(SUM(x.total), 0))::int FROM
                (SELECT DISTINCT ON (p.libro) p.aciertos, p.total FROM progreso p
                 WHERE p.usuario_id = u.id ORDER BY p.libro, p.fecha DESC) x) AS promedio
         FROM usuarios u LEFT JOIN colegios c ON c.id = u.colegio_id
         WHERE u.rol = 'alumno'${filtro}
         ORDER BY u.seccion NULLS LAST, u.username`, params);
    res.json(r.rows);
});

app.get('/profesor/alumnos/:id', autenticar('profesor', 'ti'), async (req, res) => {
    const params = [Number(req.params.id)];
    const filtro = filtroAlumnos(req.usuario, params);
    const r = await pool.query(
        `SELECT u.id, u.username, u.email, u.seccion, u.creado_en, u.ultimo_acceso, c.nombre AS colegio
         FROM usuarios u LEFT JOIN colegios c ON c.id = u.colegio_id
         WHERE u.id = $1 AND u.rol = 'alumno'${filtro}`, params);
    if (r.rows.length === 0) return res.status(404).json({ error: 'Alumno no encontrado' });
    const id = r.rows[0].id;
    const dias = await pool.query('SELECT dia::text, segundos, sesiones FROM uso_diario WHERE usuario_id = $1 ORDER BY dia', [id]);
    const libros = await pool.query(
        `SELECT DISTINCT ON (libro) libro, aciertos, total, fecha FROM progreso
         WHERE usuario_id = $1 ORDER BY libro, fecha DESC`, [id]);
    const acciones = await pool.query('SELECT tipo, texto, fecha FROM actividad WHERE usuario_id = $1 ORDER BY fecha DESC LIMIT 15', [id]);
    res.json({ alumno: r.rows[0], dias: dias.rows, libros: libros.rows, actividad: acciones.rows });
});

/* =====================================================================
   4. MATERIAL EXTRA
   ===================================================================== */
const EXTENSIONES = ['.pdf', '.png', '.jpg', '.jpeg', '.webp'];

// Alumnos y profesores ven el material de su colegio + el general (de TI)
app.get('/materiales', autenticar(), async (req, res) => {
    const r = req.usuario.rol === 'ti'
        ? await pool.query(`SELECT m.*, u.username AS autor FROM materiales m LEFT JOIN usuarios u ON u.id = m.profesor_id ORDER BY m.creado_en DESC`)
        : await pool.query(
            `SELECT m.*, u.username AS autor FROM materiales m LEFT JOIN usuarios u ON u.id = m.profesor_id
             WHERE m.colegio_id = $1 OR m.colegio_id IS NULL ORDER BY m.creado_en DESC`, [req.usuario.colegio_id]);
    res.json(r.rows);
});

app.post('/materiales', autenticar('profesor', 'ti'), async (req, res) => {
    const { titulo, tema, nombreArchivo, datos } = req.body; // datos = archivo en base64
    if (!titulo || !tema || !nombreArchivo || !datos) return res.status(400).json({ error: 'Faltan datos del material' });
    const extension = path.extname(nombreArchivo).toLowerCase();
    if (!EXTENSIONES.includes(extension)) return res.status(400).json({ error: 'Solo PDF o imágenes (png, jpg, webp)' });
    const buffer = Buffer.from(datos, 'base64');
    if (buffer.length > 10 * 1024 * 1024) return res.status(400).json({ error: 'El archivo pesa más de 10 MB' });
    // nombre aleatorio: así nadie puede pisar ni adivinar archivos
    const archivo = crypto.randomBytes(12).toString('hex') + extension;
    fs.writeFileSync(path.join(CARPETA_SUBIDAS, archivo), buffer);
    const colegio = req.usuario.rol === 'ti' ? null : req.usuario.colegio_id;
    const r = await pool.query(
        'INSERT INTO materiales (profesor_id, colegio_id, titulo, tema, archivo) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [req.usuario.id, colegio, String(titulo).slice(0, 150), String(tema).slice(0, 20), archivo]);
    res.status(201).json(r.rows[0]);
});

app.delete('/materiales/:id', autenticar('profesor', 'ti'), async (req, res) => {
    const r = await pool.query('SELECT * FROM materiales WHERE id = $1', [Number(req.params.id)]);
    const material = r.rows[0];
    if (!material) return res.status(404).json({ error: 'No existe' });
    if (req.usuario.rol !== 'ti' && material.profesor_id !== req.usuario.id) {
        return res.status(403).json({ error: 'Solo puedes borrar tu propio material' });
    }
    await pool.query('DELETE FROM materiales WHERE id = $1', [material.id]);
    fs.rm(path.join(CARPETA_SUBIDAS, material.archivo), () => {});
    res.json({ ok: true });
});

/* =====================================================================
   5. TI: colegios, licencias, usuarios y mantenimiento
   ===================================================================== */
const soloTI = autenticar('ti');

app.get('/ti/colegios', soloTI, async (req, res) => {
    const r = await pool.query(
        `SELECT c.*, (SELECT COUNT(*) FROM usuarios u WHERE u.colegio_id = c.id)::int AS usuarios
         FROM colegios c ORDER BY c.nombre`);
    res.json(r.rows);
});

app.post('/ti/colegios', soloTI, async (req, res) => {
    const nombre = String(req.body.nombre || '').trim();
    if (!nombre) return res.status(400).json({ error: 'Escribe el nombre del colegio' });
    const r = await pool.query('INSERT INTO colegios (nombre) VALUES ($1) RETURNING *', [nombre]);
    res.status(201).json(r.rows[0]);
});

app.get('/ti/licencias', soloTI, async (req, res) => {
    const r = await pool.query(
        `SELECT l.id, l.colegio_id, l.codigo, l.cupos, l.vence::text, l.activa, c.nombre AS colegio,
            (SELECT COUNT(*) FROM usuarios u WHERE u.licencia_id = l.id AND u.rol = 'alumno')::int AS usados
         FROM licencias l JOIN colegios c ON c.id = l.colegio_id ORDER BY l.vence DESC`);
    res.json(r.rows);
});

app.post('/ti/licencias', soloTI, async (req, res) => {
    const { colegio_id, cupos, vence } = req.body;
    // código legible, ej. "FIS-7K2Q-9MXA"
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let codigo = 'FIS-';
    for (let i = 0; i < 8; i++) codigo += (i === 4 ? '-' : '') + letras[crypto.randomInt(letras.length)];
    try {
        const r = await pool.query(
            'INSERT INTO licencias (colegio_id, codigo, cupos, vence) VALUES ($1, $2, $3, $4) RETURNING id, codigo',
            [Number(colegio_id), codigo, Number(cupos), vence]);
        res.status(201).json(r.rows[0]);
    } catch (error) {
        res.status(400).json({ error: 'Revisa el colegio, los cupos y la fecha.' });
    }
});

// renovar (nueva fecha), cambiar cupos o activar/desactivar
app.patch('/ti/licencias/:id', soloTI, async (req, res) => {
    const { cupos, vence, activa } = req.body;
    const r = await pool.query(
        `UPDATE licencias SET cupos = COALESCE($2, cupos), vence = COALESCE($3, vence), activa = COALESCE($4, activa)
         WHERE id = $1 RETURNING id`,
        [Number(req.params.id), cupos ? Number(cupos) : null, vence || null, typeof activa === 'boolean' ? activa : null]);
    if (r.rows.length === 0) return res.status(404).json({ error: 'No existe' });
    res.json({ ok: true });
});

app.get('/ti/usuarios', soloTI, async (req, res) => {
    const q = '%' + String(req.query.q || '').trim() + '%';
    const r = await pool.query(
        `SELECT u.id, u.username, u.email, u.rol, u.seccion, u.colegio_id, u.desactivado, u.ultimo_acceso, c.nombre AS colegio
         FROM usuarios u LEFT JOIN colegios c ON c.id = u.colegio_id
         WHERE u.username ILIKE $1 OR u.email ILIKE $1 ORDER BY u.rol, u.username LIMIT 100`, [q]);
    res.json(r.rows);
});

// cambiar rol (ej. darle rol de profesor), colegio, sección o desactivar
app.patch('/ti/usuarios/:id', soloTI, async (req, res) => {
    const { rol, colegio_id, seccion, desactivado } = req.body;
    if (rol && !['alumno', 'profesor', 'ti'].includes(rol)) return res.status(400).json({ error: 'Rol inválido' });
    if (Number(req.params.id) === req.usuario.id && (rol && rol !== 'ti' || desactivado === true)) {
        return res.status(400).json({ error: 'No puedes quitarte tu propio rol de TI ni desactivarte.' });
    }
    const r = await pool.query(
        `UPDATE usuarios SET rol = COALESCE($2, rol),
            colegio_id = CASE WHEN $3::text IS NULL THEN colegio_id WHEN $3::text = '' THEN NULL ELSE $3::int END,
            seccion = CASE WHEN $4::text IS NULL THEN seccion WHEN $4::text = '' THEN NULL ELSE $4::text END,
            desactivado = COALESCE($5, desactivado), actualizado_en = CURRENT_TIMESTAMP
         WHERE id = $1 RETURNING id`,
        [Number(req.params.id), rol || null,
         colegio_id === undefined ? null : String(colegio_id ?? ''),
         seccion === undefined ? null : String(seccion ?? ''),
         typeof desactivado === 'boolean' ? desactivado : null]);
    if (r.rows.length === 0) return res.status(404).json({ error: 'No existe' });
    res.json({ ok: true });
});

// crea un profesor directamente (TI le da la contraseña temporal)
app.post('/ti/usuarios', soloTI, async (req, res) => {
    const { username, email, rol, colegio_id, seccion } = req.body;
    if (!username || !email || !['profesor', 'ti', 'alumno'].includes(rol)) return res.status(400).json({ error: 'Faltan datos' });
    const temporal = crypto.randomBytes(6).toString('base64url');
    try {
        const hash = await bcrypt.hash(temporal, 10);
        await pool.query(
            'INSERT INTO usuarios (username, email, password_hash, rol, colegio_id, seccion) VALUES ($1, $2, $3, $4, $5, $6)',
            [username.trim(), email.trim(), hash, rol, colegio_id ? Number(colegio_id) : null, seccion || null]);
        res.status(201).json({ temporal });
    } catch (error) {
        res.status(400).json({ error: error.code === '23505' ? 'El usuario o correo ya existe' : 'No se pudo crear' });
    }
});

app.post('/ti/usuarios/:id/reiniciar', soloTI, async (req, res) => {
    const temporal = crypto.randomBytes(6).toString('base64url');
    const hash = await bcrypt.hash(temporal, 10);
    const r = await pool.query(
        'UPDATE usuarios SET password_hash = $2, intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id = $1 RETURNING id',
        [Number(req.params.id), hash]);
    if (r.rows.length === 0) return res.status(404).json({ error: 'No existe' });
    res.json({ temporal });
});

app.put('/ti/config', soloTI, async (req, res) => {
    const { mantenimiento, aviso } = req.body;
    if (mantenimiento !== undefined) {
        await pool.query("UPDATE configuracion SET valor = $1 WHERE clave = 'mantenimiento'", [mantenimiento ? 'si' : 'no']);
    }
    if (aviso !== undefined) {
        await pool.query("UPDATE configuracion SET valor = $1 WHERE clave = 'aviso'", [String(aviso).slice(0, 300)]);
    }
    res.json(await leerConfig());
});

app.get('/ti/resumen', soloTI, async (req, res) => {
    const r = await pool.query(
        `SELECT (SELECT COUNT(*) FROM colegios)::int AS colegios,
                (SELECT COUNT(*) FROM licencias WHERE activa AND vence >= CURRENT_DATE)::int AS licencias,
                (SELECT COUNT(*) FROM usuarios WHERE rol = 'alumno')::int AS alumnos,
                (SELECT COUNT(*) FROM usuarios WHERE rol = 'profesor')::int AS profesores,
                (SELECT COALESCE(SUM(segundos), 0) FROM uso_diario WHERE dia >= CURRENT_DATE - 6)::int AS segundos_semana`);
    res.json(r.rows[0]);
});

// errores no esperados: respuesta clara en vez de colgarse
app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(process.env.PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${process.env.PORT}`);
});
