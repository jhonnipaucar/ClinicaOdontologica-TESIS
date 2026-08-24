// models/usuarioModel.js
const db = require('../config/db');

const crearUsuario = async (datos) => {
    const { nombre, apellido, email, password, rol } = datos;
    const query = `
        INSERT INTO usuarios (nombre, apellido, email, password, rol) 
        VALUES (?, ?, ?, ?, ?)
    `;
    // Nota: Más adelante, antes de lanzar la tesis, encriptaremos esta contraseña
    const [resultado] = await db.execute(query, [nombre, apellido, email, password, rol]);
    return resultado;
};

const obtenerUsuarios = async () => {
    // Solo traemos los datos públicos, omitimos el password por seguridad
    const query = 'SELECT id_usuario, nombre, apellido, email, rol FROM usuarios';
    const [filas] = await db.execute(query);
    return filas;
};

// 👉 NUEVAS FUNCIONES PARA USUARIOS
const actualizarUsuario = async (id, datos) => {
    const { nombre, apellido, email, rol } = datos;
    const query = `
        UPDATE usuarios 
        SET nombre = ?, apellido = ?, email = ?, rol = ? 
        WHERE id_usuario = ?
    `;
    const [resultado] = await db.execute(query, [nombre, apellido, email, rol, id]);
    return resultado;
};

const eliminarUsuario = async (id) => {
    const query = 'DELETE FROM usuarios WHERE id_usuario = ?';
    const [resultado] = await db.execute(query, [id]);
    return resultado;
};

// Añade esta función a tu usuarioModel.js
const obtenerUsuarioPorEmail = async (email) => {
    // Aquí sí traemos el password para poder compararlo en el controlador
    const query = 'SELECT * FROM usuarios WHERE email = ?';
    const [filas] = await db.execute(query, [email]);
    return filas[0]; // Retorna el usuario si existe, o undefined si no
};

const obtenerUsuarioPorId = async (id) => {
    const query = 'SELECT * FROM usuarios WHERE id_usuario = ?';
    const [filas] = await db.execute(query, [id]);
    return filas[0]; // Retorna solo un usuario
};

const cambiarClave = async (id, nuevaClave) => {
    const query = 'UPDATE usuarios SET password = ? WHERE id_usuario = ?';
    const [resultado] = await db.execute(query, [nuevaClave, id]);
    return resultado;
};

// Actualiza tu export final para incluirla
// 👉 NUEVA TABLA Y MÉTODOS PARA RECUPERACIÓN DE CONTRASEÑA
const inicializarTablaSolicitudes = async () => {
    try {
        const query = `
            CREATE TABLE IF NOT EXISTS solicitudes_password (
                id_solicitud INT AUTO_INCREMENT PRIMARY KEY,
                id_usuario INT NOT NULL,
                email VARCHAR(255) NOT NULL,
                motivo VARCHAR(255) DEFAULT 'Olvidó su contraseña',
                estado ENUM('pendiente', 'atendido') DEFAULT 'pendiente',
                fecha_solicitud DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
            )
        `;
        await db.execute(query);
    } catch (e) {
        console.error('Error al inicializar tabla solicitudes_password:', e.message);
    }
};

// Se intenta inicializar la tabla de forma asíncrona
inicializarTablaSolicitudes();

const crearSolicitudResetPassword = async (id_usuario, email) => {
    await inicializarTablaSolicitudes();
    // Desactivamos solicitudes anteriores del mismo usuario si estaban pendientes
    await db.execute(`UPDATE solicitudes_password SET estado = 'atendido' WHERE id_usuario = ? AND estado = 'pendiente'`, [id_usuario]);
    
    const query = `
        INSERT INTO solicitudes_password (id_usuario, email, estado)
        VALUES (?, ?, 'pendiente')
    `;
    const [resultado] = await db.execute(query, [id_usuario, email]);
    return resultado;
};

const obtenerSolicitudesPendientes = async () => {
    await inicializarTablaSolicitudes();
    const query = `
        SELECT s.id_solicitud, s.id_usuario, s.email, s.fecha_solicitud, s.estado,
               u.nombre, u.apellido, p.cedula, p.id_paciente
        FROM solicitudes_password s
        JOIN usuarios u ON s.id_usuario = u.id_usuario
        LEFT JOIN pacientes p ON (s.id_usuario = p.id_usuario OR LOWER(s.email) = LOWER(p.email))
        WHERE s.estado = 'pendiente'
        ORDER BY s.fecha_solicitud DESC
    `;
    const [filas] = await db.execute(query);
    return filas;
};

const atenderSolicitudReset = async (id_usuario, email = null) => {
    await inicializarTablaSolicitudes();
    let query = `UPDATE solicitudes_password SET estado = 'atendido' WHERE (id_usuario = ?`;
    const params = [id_usuario];
    if (email) {
        query += ` OR LOWER(email) = LOWER(?)`;
        params.push(email);
    }
    query += `) AND estado = 'pendiente'`;
    const [resultado] = await db.execute(query, params);
    return resultado;
};

module.exports = { 
    crearUsuario, 
    obtenerUsuarios, 
    actualizarUsuario, 
    eliminarUsuario, 
    obtenerUsuarioPorEmail, 
    obtenerUsuarioPorId, 
    cambiarClave,
    crearSolicitudResetPassword,
    obtenerSolicitudesPendientes,
    atenderSolicitudReset
};