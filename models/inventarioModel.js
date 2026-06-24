const db = require('../config/db');

const crearArticulo = async (datos) => {
    const { id_proveedor, nombre, descripcion, cantidad_stock, unidad_medida, precio_unitario } = datos;
    const query = `INSERT INTO inventario (id_proveedor, nombre, descripcion, cantidad_stock, unidad_medida, precio_unitario) VALUES (?, ?, ?, ?, ?, ?)`;
    const [resultado] = await db.execute(query, [id_proveedor, nombre, descripcion, cantidad_stock, unidad_medida, precio_unitario]);
    return resultado;
};

const obtenerInventario = async () => {
    // LEFT JOIN para que el artículo aparezca incluso si su proveedor fue eliminado
    const query = `
        SELECT i.*, p.nombre_empresa AS proveedor 
        FROM inventario i 
        LEFT JOIN proveedores p ON i.id_proveedor = p.id_proveedor
    `;
    const [filas] = await db.execute(query);
    return filas;
};

const actualizarArticulo = async (id, datos) => {
    const { id_proveedor, nombre, descripcion, cantidad_stock, unidad_medida, precio_unitario } = datos;
    const query = `UPDATE inventario SET id_proveedor = ?, nombre = ?, descripcion = ?, cantidad_stock = ?, unidad_medida = ?, precio_unitario = ? WHERE id_articulo = ?`;
    const [resultado] = await db.execute(query, [id_proveedor, nombre, descripcion, cantidad_stock, unidad_medida, precio_unitario, id]);
    return resultado;
};

const eliminarArticulo = async (id) => {
    const query = 'DELETE FROM inventario WHERE id_articulo = ?';
    const [resultado] = await db.execute(query, [id]);
    return resultado;
};

module.exports = { crearArticulo, obtenerInventario, actualizarArticulo, eliminarArticulo };