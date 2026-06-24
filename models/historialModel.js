// models/historialModel.js
const db = require('../config/db');

const crearHistorial = async (datos) => {
    const { id_paciente, alergias, antecedentes_medicos } = datos;
    const query = `
        INSERT INTO historiales_clinicos (id_paciente, alergias, antecedentes_medicos) 
        VALUES (?, ?, ?)
    `;
    const [resultado] = await db.execute(query, [id_paciente, alergias, antecedentes_medicos]);
    return resultado;
};

const obtenerHistoriales = async () => {
    const query = `
        SELECT h.id_historial, h.alergias, h.antecedentes_medicos, h.fecha_creacion,
               p.id_paciente, p.cedula, p.nombre, p.apellido
        FROM historiales_clinicos h
        JOIN pacientes p ON h.id_paciente = p.id_paciente
    `;
    const [filas] = await db.execute(query);
    return filas;
};

const actualizarHistorial = async (id, datos) => {
    const { alergias, antecedentes_medicos } = datos;
    const query = `
        UPDATE historiales_clinicos 
        SET alergias = ?, antecedentes_medicos = ? 
        WHERE id_historial = ?
    `;
    const [resultado] = await db.execute(query, [alergias, antecedentes_medicos, id]);
    return resultado;
};

module.exports = { crearHistorial, obtenerHistoriales, actualizarHistorial };