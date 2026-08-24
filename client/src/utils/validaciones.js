// client/src/utils/validaciones.js

export const validarCedulaEcuatoriana = (cedula) => {
    // Modo desarrollo: 10 dígitos numéricos
    return /^\d{10}$/.test(cedula);
};

export const validarPasswordSegura = (password) => {
    if (!password || password.length < 8) return false;
    const tieneLetra = /[a-zA-Z]/.test(password);
    const tieneNumero = /\d/.test(password);
    return tieneLetra && tieneNumero;
};