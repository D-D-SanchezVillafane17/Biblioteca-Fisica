/* Crea la PRIMERA cuenta de TI (nadie puede dársela desde la web).
   Uso:  node crear-ti.js <usuario> <correo> <contraseña>          */
require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const [usuario, correo, clave] = process.argv.slice(2);
if (!usuario || !correo || !clave) {
    console.log('Uso: node crear-ti.js <usuario> <correo> <contraseña>');
    process.exit(1);
}

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

(async () => {
    try {
        const hash = await bcrypt.hash(clave, 10);
        await pool.query("INSERT INTO usuarios (username, email, password_hash, rol) VALUES ($1, $2, $3, 'ti')", [usuario, correo, hash]);
        console.log('Cuenta de TI creada: ' + usuario);
    } catch (error) {
        console.log(error.code === '23505' ? 'Ese usuario o correo ya existe.' : 'Error: ' + error.message);
    }
    await pool.end();
})();
