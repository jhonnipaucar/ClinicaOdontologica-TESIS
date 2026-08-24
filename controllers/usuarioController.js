// controllers/usuarioController.js
const Usuario = require('../models/usuarioModel');
const Paciente = require('../models/pacienteModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt'); // 🌟 Importamos bcrypt

const registrarUsuario = async (req, res) => {
    try {
        const datosUsuario = { ...req.body };

        // 🌟 NUEVO: Si el usuario envía una contraseña al registrarse, la encriptamos
        if (datosUsuario.password) {
            const saltRounds = 10;
            datosUsuario.password = await bcrypt.hash(datosUsuario.password, saltRounds);
        }

        const resultado = await Usuario.crearUsuario(datosUsuario);
        res.status(201).json({
            mensaje: '✅ Usuario registrado con éxito',
            id_usuario: resultado.insertId
        });
    } catch (error) {
        console.error('Error al registrar usuario:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ mensaje: '❌ El email ya está registrado' });
        }
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const listarUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuario.obtenerUsuarios();
        res.status(200).json(usuarios);
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const modificarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Usuario.actualizarUsuario(id, req.body);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        res.status(200).json({ mensaje: '✅ Usuario actualizado' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al actualizar usuario' });
    }
};

const borrarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Usuario.eliminarUsuario(id);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        res.status(200).json({ mensaje: '✅ Usuario eliminado' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar usuario' });
    }
};

const loginUsuario = async (req, res) => {
    try {
        // Quitamos espacios accidentales, pero conservamos las mayúsculas exactas que escribió el usuario
        const emailIngresado = req.body.email.trim();
        const password = req.body.password;
        
        // MySQL buscará el correo ignorando mayúsculas/minúsculas por su configuración nativa
        const usuario = await Usuario.obtenerUsuarioPorEmail(emailIngresado);
        
        if (!usuario) {
            return res.status(404).json({ mensaje: '❌ Correo no registrado en el sistema' });
        }
        // 🌟 Bloqueo de usuarios inactivos / pacientes archivados (estado = 0)
        if (usuario.rol === 'cliente') {
            const paciente = await Paciente.obtenerPacientePorIdUsuario(usuario.id_usuario);
            if (paciente && (paciente.estado === 0 || paciente.estado === false || paciente.estado === '0')) {
                return res.status(403).json({ mensaje: '❌ Tu cuenta ha sido desactivada por la clínica. Comunícate con nosotros para más información.' });
            }
        } else if (usuario.estado === 'inactivo' || usuario.estado === 0 || usuario.estado === false) {
            return res.status(403).json({ mensaje: '❌ Tu cuenta ha sido desactivada. Comunícate con la clínica para más información.' });
        }

        // 🌟 NUEVO: VALIDACIÓN ESTRICTA (Case-Sensitive)
        // Verificamos que el correo que trajo la BD sea textualmente IDÉNTICO al que se escribió
        if (usuario.email !== emailIngresado) {
            return res.status(401).json({ mensaje: '❌ El correo debe coincidir exactamente con las mayúsculas y minúsculas registradas' });
        }

        let passwordValida = false;

        // Lógica de "Migración Suave" de la contraseña
        if (usuario.password.startsWith('$2')) {
            passwordValida = await bcrypt.compare(password, usuario.password);
        } else {
            if (password === usuario.password) {
                passwordValida = true;
                const saltRounds = 10;
                const passwordMigrada = await bcrypt.hash(password, saltRounds);
                await Usuario.cambiarClave(usuario.id_usuario, passwordMigrada);
                console.log(`Clave del usuario ${emailIngresado} migrada a Hash exitosamente.`);
            }
        }

        if (!passwordValida) {
            return res.status(401).json({ mensaje: '❌ Contraseña incorrecta' });
        }

        const token = jwt.sign(
            { id_usuario: usuario.id_usuario, rol: usuario.rol },
            process.env.JWT_SECRET || 'llave_secreta_tesis_premium', 
            { expiresIn: '8h' } 
        );

        res.status(200).json({
            mensaje: '✅ Login exitoso',
            token: token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                rol: usuario.rol
            }
        });
    } catch (error) {
        console.error('Error en el login:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const actualizarPassword = async (req, res) => {
    try {
        const { id_usuario, passwordActual, passwordNueva } = req.body;

        if (!passwordNueva || passwordNueva.length < 8 || !/[a-zA-Z]/.test(passwordNueva) || !/\d/.test(passwordNueva)) {
            return res.status(400).json({ mensaje: '❌ La nueva contraseña debe tener al menos 8 caracteres e incluir letras y números.' });
        }

        // 1. Buscamos al usuario
        const usuario = await Usuario.obtenerUsuarioPorId(id_usuario);
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }

        // 2. 🌟 NUEVO: Validamos que la contraseña actual ingresada coincida con el hash
        const passwordValida = await bcrypt.compare(passwordActual, usuario.password);
        if (!passwordValida) {
            return res.status(401).json({ mensaje: '❌ La contraseña actual es incorrecta' });
        }

        // 3. 🌟 NUEVO: Encriptamos la nueva contraseña antes de guardarla
        const saltRounds = 10;
        const passwordNuevaHasheada = await bcrypt.hash(passwordNueva, saltRounds);

        // 4. Actualizamos usando la versión encriptada
        await Usuario.cambiarClave(id_usuario, passwordNuevaHasheada);
        res.status(200).json({ mensaje: '✅ Contraseña actualizada con éxito' });

    } catch (error) {
        console.error('Error al cambiar contraseña:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const solicitarResetPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ mensaje: '❌ Debes ingresar tu correo electrónico' });
        }

        const emailTrimmed = email.trim();
        const usuario = await Usuario.obtenerUsuarioPorEmail(emailTrimmed);

        if (!usuario) {
            return res.status(404).json({ mensaje: '❌ No se encontró ninguna cuenta registrada con este correo electrónico' });
        }

        // Solo se permite a clientes solicitar el restablecimiento
        if (usuario.rol !== 'cliente') {
            return res.status(400).json({ mensaje: '❌ Las solicitudes automáticas son para cuentas de pacientes. Si eres médico o administrador, contacta a soporte.' });
        }

        await Usuario.crearSolicitudResetPassword(usuario.id_usuario, usuario.email);

        res.status(200).json({
            mensaje: '✅ Solicitud enviada correctamente. El administrador ha sido notificado para restablecer tu clave.'
        });

    } catch (error) {
        console.error('Error al solicitar reset de clave:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al procesar la solicitud' });
    }
};

const listarSolicitudesReset = async (req, res) => {
    try {
        const solicitudes = await Usuario.obtenerSolicitudesPendientes();
        res.status(200).json(solicitudes);
    } catch (error) {
        console.error('Error al obtener solicitudes de reset:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const resetPasswordPorAdmin = async (req, res) => {
    try {
        const { id_usuario, email, nuevaPassword } = req.body;

        if ((!id_usuario && !email) || !nuevaPassword) {
            return res.status(400).json({ mensaje: '❌ Falta el usuario, correo o la nueva contraseña' });
        }

        if (nuevaPassword.length < 8 || !/[a-zA-Z]/.test(nuevaPassword) || !/\d/.test(nuevaPassword)) {
            return res.status(400).json({ mensaje: '❌ La contraseña debe tener al menos 8 caracteres e incluir letras y números.' });
        }

        let usuario = null;
        if (id_usuario) {
            usuario = await Usuario.obtenerUsuarioPorId(id_usuario);
        }
        if (!usuario && email) {
            usuario = await Usuario.obtenerUsuarioPorEmail(email.trim());
        }

        if (!usuario) {
            return res.status(404).json({ mensaje: '❌ No se encontró la cuenta de usuario asociada a este paciente' });
        }

        const saltRounds = 10;
        const passwordHasheada = await bcrypt.hash(nuevaPassword, saltRounds);

        await Usuario.cambiarClave(usuario.id_usuario, passwordHasheada);
        await Usuario.atenderSolicitudReset(usuario.id_usuario, usuario.email);

        res.status(200).json({ mensaje: '✅ Contraseña restablecida con éxito por el administrador' });

    } catch (error) {
        console.error('Error al resetear clave por admin:', error);
        res.status(500).json({ mensaje: 'Error al cambiar la contraseña' });
    }
};

module.exports = { 
    registrarUsuario, 
    listarUsuarios, 
    modificarUsuario, 
    borrarUsuario, 
    loginUsuario, 
    actualizarPassword,
    solicitarResetPassword,
    listarSolicitudesReset,
    resetPasswordPorAdmin
};