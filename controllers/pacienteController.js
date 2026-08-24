// controllers/pacienteController.js
const Paciente = require('../models/pacienteModel');
const Cita = require('../models/citaModel');
const db = require('../config/db'); // Importamos db para controlar la transacción
const bcrypt = require('bcrypt');

const registrarPaciente = async (req, res) => {
    // Obtenemos una conexión dedicada del pool para poder controlar la transacción
    const connection = await db.getConnection();
    
    try {
        // Iniciamos la transacción (Bloque de seguridad: Todo o Nada)
        await connection.beginTransaction();

        const { nombre, apellido, email, cedula } = req.body;

        // 🌟 NUEVO: Encriptar la contraseña (usamos la cédula como base)
        const saltRounds = 10;
        const passwordHasheada = await bcrypt.hash(cedula, saltRounds);

        // PASO 1: Insertar en la tabla 'usuarios' para generar sus credenciales
        // Usamos la contraseña encriptada en lugar del texto plano
        const queryUsuario = `
            INSERT INTO usuarios (nombre, apellido, email, password, rol) 
            VALUES (?, ?, ?, ?, 'cliente')
        `;
        
        // 🌟 CAMBIO: Pasamos 'passwordHasheada' en el arreglo de valores
        const [resultadoUsuario] = await connection.execute(queryUsuario, [nombre, apellido, email, passwordHasheada]);
        const id_usuario = resultadoUsuario.insertId;

        // PASO 2: Insertar en la tabla 'pacientes' pasando el id_usuario y la conexión activa
        await Paciente.crearPaciente(req.body, id_usuario, connection);

        // Si ambos inserts se realizaron con éxito, guardamos los cambios permanentemente en la BD
        await connection.commit();

        res.status(201).json({
            mensaje: '✅ Paciente y cuenta de acceso creados con éxito',
            id_usuario: id_usuario
        });

    } catch (error) {
        // Si cualquiera de los dos pasos falla, cancelamos todo el progreso inmediatamente
        await connection.rollback();
        console.error('Error en la transacción de registro de paciente:', error);

        // Control de errores específicos de duplicidad
        if (error.code === 'ER_DUP_ENTRY') {
            if (error.message.includes('email') || error.sqlMessage?.includes('email')) {
                return res.status(400).json({ mensaje: '❌ El correo electrónico ya está registrado' });
            }
            return res.status(400).json({ mensaje: '❌ La cédula ya está registrada en el sistema' });
        }
        res.status(500).json({ mensaje: 'Error interno del servidor al registrar' });
    } finally {
        // Muy importante: liberamos la conexión y la devolvemos al pool
        connection.release();
    }
};

const listarPacientes = async (req, res) => {
    try {
        const pacientes = await Paciente.obtenerPacientes();
        res.status(200).json(pacientes);
    } catch (error) {
        console.error('Error al obtener pacientes:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const listarPacientesInactivos = async (req, res) => {
    try {
        // Asegúrate de requerir obtenerPacientesInactivos desde tu modelo al inicio del archivo
        const Paciente = require('../models/pacienteModel');
        const pacientes = await Paciente.obtenerPacientesInactivos();
        res.status(200).json(pacientes);
    } catch (error) {
        console.error('Error al obtener pacientes inactivos:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const modificarPaciente = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const { id } = req.params;
        const { nombre, apellido, email } = req.body;

        // 1. Obtener id_usuario asociado al paciente
        const [pacientes] = await connection.execute('SELECT id_usuario FROM pacientes WHERE id_paciente = ?', [id]);
        if (pacientes.length === 0) {
            await connection.rollback();
            return res.status(404).json({ mensaje: 'Paciente no encontrado' });
        }

        const id_usuario = pacientes[0].id_usuario;

        // 2. Actualizar paciente en la tabla pacientes
        const resultado = await Paciente.actualizarPaciente(id, req.body, connection);

        if (resultado.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ mensaje: 'Paciente no encontrado' });
        }

        // 3. Si tiene cuenta de usuario asociada, actualizar también en la tabla usuarios (nombre, apellido, email)
        if (id_usuario) {
            await connection.execute(
                'UPDATE usuarios SET nombre = ?, apellido = ?, email = ? WHERE id_usuario = ?',
                [nombre, apellido, email, id_usuario]
            );
        }

        await connection.commit();
        res.status(200).json({ mensaje: '✅ Datos del paciente actualizados con éxito' });
    } catch (error) {
        await connection.rollback();
        console.error('Error al actualizar paciente:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            if (error.message?.includes('email') || error.sqlMessage?.includes('email')) {
                return res.status(400).json({ mensaje: '❌ El correo electrónico ya está registrado por otro usuario' });
            }
            return res.status(400).json({ mensaje: '❌ La cédula ya está registrada en el sistema' });
        }

        res.status(500).json({ mensaje: 'Error interno del servidor al actualizar paciente' });
    } finally {
        connection.release();
    }
};

const borrarPaciente = async (req, res) => {
    try {
        const { id } = req.params;

        // 🌟 VALIDACIÓN: No se puede archivar un paciente si tiene citas pendientes
        const tienePendientes = await Cita.tieneCitasPendientesPaciente(id);
        if (tienePendientes) {
            return res.status(400).json({ 
                mensaje: '❌ No se puede archivar el paciente porque tiene citas pendientes programadas. Cancela o completa sus citas primero.' 
            });
        }

        const resultado = await Paciente.eliminarPaciente(id);
        
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Paciente no encontrado' });
        }
        res.status(200).json({ mensaje: '✅ Paciente archivado correctamente' });
    } catch (error) {
        console.error('Error al archivar paciente:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al archivar paciente' });
    }
};

const activarPaciente = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Paciente.activarPaciente(id);
        
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Paciente no encontrado' });
        }
        res.status(200).json({ mensaje: '✅ Paciente restaurado correctamente' });
    } catch (error) {
        console.error('Error al restaurar paciente:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al restaurar paciente' });
    }
};

module.exports = { registrarPaciente, listarPacientes, modificarPaciente, borrarPaciente, listarPacientesInactivos, activarPaciente };