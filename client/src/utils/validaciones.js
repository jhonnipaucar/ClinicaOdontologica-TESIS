// client/src/utils/validaciones.js

export const validarCedulaEcuatoriana = (cedula) => {
    // =================================================================
    // MODO DESARROLLO (PRUEBAS): 
    // Solo verifica que tenga 10 números para poder inventar datos.
    // =================================================================
    return /^\d{10}$/.test(cedula);


    // =================================================================
    // MODO PRODUCCIÓN (TESIS): 
    // El día de tu defensa, borra la línea de arriba (el return test) 
    // y quita los comentarios (/* y */) de este bloque de abajo.
    // =================================================================
    /*
    // 1. Debe tener 10 dígitos numéricos
    if (!/^\d{10}$/.test(cedula)) return false;

    // 2. Verificar código de provincia (primeros 2 dígitos entre 01 y 24)
    const provincia = parseInt(cedula.substring(0, 2), 10);
    if (provincia < 1 || provincia > 24) return false;

    // 3. Algoritmo de Módulo 10
    const digitoVerificador = parseInt(cedula.substring(9, 10), 10);
    let suma = 0;

    for (let i = 0; i < 9; i++) {
        let multi = parseInt(cedula.charAt(i), 10);
        if (i % 2 === 0) { 
            multi *= 2;
            if (multi > 9) multi -= 9;
        }
        suma += multi;
    }

    const decenaSuperior = Math.ceil(suma / 10) * 10;
    let resta = decenaSuperior - suma;
    if (resta === 10) resta = 0;

    return resta === digitoVerificador;
    */
};