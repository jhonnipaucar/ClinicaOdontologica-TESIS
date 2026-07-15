const pool = require('../config/db');

const guardarOdontograma = async (req, res) => {
    try {
        const { id_paciente } = req.params;
        const { datos_dentales } = req.body;

        // 1. Buscamos si el paciente ya tiene un historial clínico
        let [historial] = await pool.query(
            'SELECT id_historial FROM historiales_clinicos WHERE id_paciente = ?', 
            [id_paciente]
        );

        let id_historial;

        // 🌟 LA MAGIA: Si no tiene historial, se lo creamos en automático
        if (historial.length === 0) {
            const [nuevoHistorial] = await pool.query(
                'INSERT INTO historiales_clinicos (id_paciente) VALUES (?)',
                [id_paciente]
            );
            id_historial = nuevoHistorial.insertId; // Tomamos el ID del historial recién creado
        } else {
            id_historial = historial[0].id_historial; // Si ya lo tenía, lo usamos
        }

        const datosJSON = JSON.stringify(datos_dentales);

        // 2. Verificamos si ya existe un odontograma vinculado a ese historial
        const [existe] = await pool.query(
            'SELECT id_odontograma FROM odontogramas WHERE id_historial = ?', 
            [id_historial]
        );

        if (existe.length > 0) {
            // Actualizar existente
            await pool.query(
                'UPDATE odontogramas SET datos_dentales = ? WHERE id_historial = ?', 
                [datosJSON, id_historial]
            );
        } else {
            // Insertar nuevo
            await pool.query(
                'INSERT INTO odontogramas (id_historial, datos_dentales) VALUES (?, ?)', 
                [id_historial, datosJSON]
            );
        }

        res.status(200).json({ mensaje: 'Odontograma guardado con éxito' });
    } catch (error) {
        console.error('Error al guardar odontograma:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al guardar.' });
    }
};

const obtenerOdontograma = async (req, res) => {
    try {
        const { id_paciente } = req.params;

        const [historial] = await pool.query(
            'SELECT id_historial FROM historiales_clinicos WHERE id_paciente = ?', 
            [id_paciente]
        );

        // Si no hay historial, devolvemos un mensaje limpio sin error para que el frontend no se asuste
        if (historial.length === 0) {
            return res.status(200).json({ mensaje: 'Odontograma nuevo' });
        }

        const [odontograma] = await pool.query(
            'SELECT datos_dentales FROM odontogramas WHERE id_historial = ?', 
            [historial[0].id_historial]
        );

        if (odontograma.length === 0) {
            return res.status(200).json({ mensaje: 'Odontograma nuevo' });
        }

        res.status(200).json(odontograma[0]);
    } catch (error) {
        console.error('Error al obtener odontograma:', error);
        res.status(500).json({ mensaje: 'Error al obtener los datos.' });
    }
};

module.exports = {
    guardarOdontograma,
    obtenerOdontograma
};