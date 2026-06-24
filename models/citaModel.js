// models/citaModel.js
const db = require('../config/db');

const agendarCita = async (datos) => {
    const { id_paciente, id_usuario, fecha_hora, motivo } = datos;
    const query = `
        INSERT INTO citas (id_paciente, id_usuario, fecha_hora, motivo, estado) 
        VALUES (?, ?, ?, ?, 'programada')
    `;
    const [resultado] = await db.execute(query, [id_paciente, id_usuario, fecha_hora, motivo]);
    return resultado;
};

const obtenerCitas = async () => {
    // Usamos JOIN para traer los nombres reales en lugar de solo los IDs
    const query = `
        SELECT c.id_cita, c.fecha_hora, c.motivo, c.estado, 
               p.nombre AS paciente_nombre, p.apellido AS paciente_apellido,
               u.nombre AS odontologo_nombre
        FROM citas c
        JOIN pacientes p ON c.id_paciente = p.id_paciente
        JOIN usuarios u ON c.id_usuario = u.id_usuario
    `;
    const [filas] = await db.execute(query);
    return filas;
};

// 👉 NUEVAS FUNCIONES PARA CITAS
const actualizarCita = async (id, datos) => {
    const { fecha_hora, motivo, estado } = datos;
    const query = `
        UPDATE citas 
        SET fecha_hora = ?, motivo = ?, estado = ? 
        WHERE id_cita = ?
    `;
    const [resultado] = await db.execute(query, [fecha_hora, motivo, estado, id]);
    return resultado;
};

const eliminarCita = async (id) => {
    // Físicamente borramos la cita de la base de datos (útil si se creó por error)
    const query = 'DELETE FROM citas WHERE id_cita = ?';
    const [resultado] = await db.execute(query, [id]);
    return resultado;
};

// Actualiza tu export final
module.exports = { agendarCita, obtenerCitas, actualizarCita, eliminarCita };