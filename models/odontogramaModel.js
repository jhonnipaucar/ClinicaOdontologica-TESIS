// models/odontogramaModel.js
const db = require('../config/db');

const registrarDiente = async (datos) => {
    // numero_diente usará la nomenclatura FDI (ej: 11, 18, 48)
    const { id_historial, numero_diente, estado, observaciones } = datos;
    const query = `
        INSERT INTO odontogramas (id_historial, numero_diente, estado, observaciones)
        VALUES (?, ?, ?, ?)
    `;
    const [resultado] = await db.execute(query, [id_historial, numero_diente, estado, observaciones]);
    return resultado;
};

// 👉 ATENCIÓN AQUÍ: Buscamos filtrando por el ID del historial
const obtenerOdontogramaPorHistorial = async (id_historial) => {
    const query = 'SELECT * FROM odontogramas WHERE id_historial = ? ORDER BY numero_diente ASC';
    const [filas] = await db.execute(query, [id_historial]);
    return filas;
};

const actualizarDiente = async (id_odontograma, datos) => {
    const { estado, observaciones } = datos;
    const query = `
        UPDATE odontogramas
        SET estado = ?, observaciones = ?
        WHERE id_odontograma = ?
    `;
    const [resultado] = await db.execute(query, [estado, observaciones, id_odontograma]);
    return resultado;
};

// Tampoco hacemos DELETE aquí por las mismas reglas médicas que el historial
module.exports = { registrarDiente, obtenerOdontogramaPorHistorial, actualizarDiente };