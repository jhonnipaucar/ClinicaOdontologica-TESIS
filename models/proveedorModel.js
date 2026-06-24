const db = require('../config/db');

const crearProveedor = async (datos) => {
    const { nombre_empresa, nombre_contacto, telefono, email, direccion } = datos;
    const query = `INSERT INTO proveedores (nombre_empresa, nombre_contacto, telefono, email, direccion) VALUES (?, ?, ?, ?, ?)`;
    const [resultado] = await db.execute(query, [nombre_empresa, nombre_contacto, telefono, email, direccion]);
    return resultado;
};

const obtenerProveedores = async () => {
    const query = 'SELECT * FROM proveedores';
    const [filas] = await db.execute(query);
    return filas;
};

const actualizarProveedor = async (id, datos) => {
    const { nombre_empresa, nombre_contacto, telefono, email, direccion, estado } = datos;
    const query = `UPDATE proveedores SET nombre_empresa = ?, nombre_contacto = ?, telefono = ?, email = ?, direccion = ?, estado = ? WHERE id_proveedor = ?`;
    const [resultado] = await db.execute(query, [nombre_empresa, nombre_contacto, telefono, email, direccion, estado, id]);
    return resultado;
};

const eliminarProveedor = async (id) => {
    const query = 'DELETE FROM proveedores WHERE id_proveedor = ?';
    const [resultado] = await db.execute(query, [id]);
    return resultado;
};

module.exports = { crearProveedor, obtenerProveedores, actualizarProveedor, eliminarProveedor };