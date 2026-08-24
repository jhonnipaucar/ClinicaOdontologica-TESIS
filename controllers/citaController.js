// controllers/citaController.js
const Cita = require('../models/citaModel');

const crearCita = async (req, res) => {
    try {
        const { id_paciente, id_usuario, fecha_hora, motivo } = req.body;

        // ---------------------------------------------------------
        // ESCUDO DE VALIDACIONES (REGLA DE ORO)
        // ---------------------------------------------------------
        
        // Convertimos el string a fecha para hacer los cálculos
        const fechaCita = new Date(fecha_hora);
        const fechaActual = new Date();

        // VALIDACIÓN 1: ¿Es una cita en el pasado?
        if (fechaCita < fechaActual) {
            return res.status(400).json({ 
                mensaje: '❌ No puedes agendar una cita en una fecha u hora que ya pasó.' 
            });
        }

        // VALIDACIÓN 2: ¿Está dentro del horario de la clínica (8:00 AM a 6:00 PM)?
        const hora = fechaCita.getHours();
        if (hora < 8 || hora >= 18) {
            return res.status(400).json({ 
                mensaje: '❌ El horario seleccionado está fuera de la jornada laboral (08:00 a 18:00).' 
            });
        }

        // Adaptamos la fecha para MySQL
        let fechaMySQL = fecha_hora.replace('T', ' ');
        if (fechaMySQL.length === 16) {
            fechaMySQL += ':00'; // Le añadimos los segundos si faltan
        }

        // VALIDACIÓN 3: ¿El doctor ya está ocupado?
        const citasDoctor = await Cita.validarDisponibilidadDoctor(id_usuario, fechaMySQL);
        if (citasDoctor.length > 0) {
            return res.status(400).json({ 
                mensaje: '❌ El doctor ya tiene una cita médica programada exactamente en este horario.' 
            });
        }

        // VALIDACIÓN 4: ¿El paciente ya tiene una cita médica en este mismo horario con otro u otro doctor?
        const citasPaciente = await Cita.validarDisponibilidadPaciente(id_paciente, fechaMySQL);
        if (citasPaciente.length > 0) {
            return res.status(400).json({ 
                mensaje: '❌ El paciente ya tiene una cita médica programada en este mismo horario.' 
            });
        }

        // ---------------------------------------------------------
        // FIN DE VALIDACIONES - GUARDAR EN BASE DE DATOS
        // ---------------------------------------------------------

        const resultado = await Cita.agendarCita({
            id_paciente,
            id_usuario,
            fecha_hora: fechaMySQL,
            motivo
        });

        res.status(201).json({
            mensaje: '✅ Cita agendada con éxito',
            id_cita: resultado.insertId
        });

    } catch (error) {
        console.error('Error al agendar cita:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const listarCitas = async (req, res) => {
    try {
        const citas = await Cita.obtenerCitas();
        res.status(200).json(citas);
    } catch (error) {
        console.error('Error al obtener citas:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const modificarCita = async (req, res) => {
    try {
        const { id } = req.params;
        const { fecha_hora, motivo, estado } = req.body;

        // Si se modifica la cita a un estado distinto a cancelada y se envía la fecha, validamos disponibilidad
        if (estado !== 'cancelada' && fecha_hora) {
            let fechaMySQL = fecha_hora.replace('T', ' ');
            if (fechaMySQL.length === 16) fechaMySQL += ':00';

            const citaActual = await Cita.obtenerCitaPorId(id);
            if (citaActual) {
                const doctorOcupado = await Cita.validarDisponibilidadDoctor(citaActual.id_usuario, fechaMySQL, id);
                if (doctorOcupado.length > 0) {
                    return res.status(400).json({ mensaje: '❌ El doctor ya tiene otra cita en este horario.' });
                }
                const pacienteOcupado = await Cita.validarDisponibilidadPaciente(citaActual.id_paciente, fechaMySQL, id);
                if (pacienteOcupado.length > 0) {
                    return res.status(400).json({ mensaje: '❌ El paciente ya tiene otra cita en este horario.' });
                }
            }
        }

        const resultado = await Cita.actualizarCita(id, req.body);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Cita no encontrada' });
        res.status(200).json({ mensaje: '✅ Cita actualizada correctamente' });
    } catch (error) {
        console.error('Error al actualizar cita:', error);
        res.status(500).json({ mensaje: 'Error al actualizar cita' });
    }
};

const borrarCita = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Cita.eliminarCita(id);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Cita no encontrada' });
        res.status(200).json({ mensaje: '✅ Cita eliminada' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar cita' });
    }
};

module.exports = { crearCita, listarCitas, modificarCita, borrarCita };