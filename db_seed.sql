-- db_seed.sql
-- Script de Limpieza y Carga de Datos Profesionales para la Defensa
-- Ejecutar en MySQL Workbench en la base de datos `clinica_odontologica`

-- 1. Desactivar temporalmente el chequeo de llaves foráneas para poder limpiar las tablas sin errores
SET FOREIGN_KEY_CHECKS = 0;

-- 2. Vaciar las tablas existentes (reinicia también los contadores auto-incrementales)
TRUNCATE TABLE solicitudes_password;
TRUNCATE TABLE citas;
TRUNCATE TABLE odontogramas;
TRUNCATE TABLE historiales_clinicos;
TRUNCATE TABLE pacientes;
TRUNCATE TABLE usuarios;
TRUNCATE TABLE inventario;
TRUNCATE TABLE proveedores;

-- 3. Activar nuevamente el chequeo de llaves foráneas para mantener la integridad de la base de datos
SET FOREIGN_KEY_CHECKS = 1;

-- 4. Insertar Usuarios
-- Contraseñas:
-- - Jhonni Paucar (admin): root
-- - Dra. Ana López / Dr. Carlos Mendoza (odontólogos): doctor123
-- - Pacientes: cliente123
INSERT INTO usuarios (id_usuario, nombre, apellido, email, password, rol) VALUES
(1, 'Jhonni', 'Paucar', 'jhonnipaucar@gmail.com', '$2b$10$GBKKzTjxm.SjlYSiS9O4uOipy74wcW2OMjyJ2Qzm6flansRpLMwle', 'administrador'),
(2, 'Ana', 'López', 'ana.lopez@odontopremium.com', '$2b$10$llIGJ12.H5qLoLxE48s.IOT7XJJlzPfQlcVfVytRAM4EEgRnUh0Hy', 'odontologo'),
(3, 'Carlos', 'Mendoza', 'carlos.mendoza@odontopremium.com', '$2b$10$llIGJ12.H5qLoLxE48s.IOT7XJJlzPfQlcVfVytRAM4EEgRnUh0Hy', 'odontologo'),
(4, 'María', 'Rodríguez', 'maria.rodriguez@gmail.com', '$2b$10$gCWDykMzbEPRqgrK.FZVRu9E2UnCXOhMYlH3aN55nZoobJN875PQW', 'cliente'),
(5, 'Juan', 'Pérez', 'juan.perez@gmail.com', '$2b$10$gCWDykMzbEPRqgrK.FZVRu9E2UnCXOhMYlH3aN55nZoobJN875PQW', 'cliente'),
(6, 'Sofía', 'Castro', 'sofia.castro@gmail.com', '$2b$10$gCWDykMzbEPRqgrK.FZVRu9E2UnCXOhMYlH3aN55nZoobJN875PQW', 'cliente');

-- 5. Insertar Pacientes
INSERT INTO pacientes (id_paciente, cedula, nombre, apellido, fecha_nacimiento, telefono, email, direccion, id_usuario, estado) VALUES
(1, '1723456789', 'María', 'Rodríguez', '1995-05-12', '0991234567', 'maria.rodriguez@gmail.com', 'Quito, Av. 10 de Agosto', 4, 1),
(2, '1798765432', 'Juan', 'Pérez', '1988-11-23', '0987654321', 'juan.perez@gmail.com', 'Quito, Av. Eloy Alfaro', 5, 1),
(3, '1745612398', 'Sofía', 'Castro', '2001-08-04', '0976543210', 'sofia.castro@gmail.com', 'Quito, Av. La Prensa', 6, 1);

-- 6. Insertar Historiales Clínicos
INSERT INTO historiales_clinicos (id_historial, id_paciente, alergias, antecedentes_medicos) VALUES
(1, 1, 'Ninguna', 'Ninguno'),
(2, 2, 'Penicilina', 'Hipertensión controlada'),
(3, 3, 'Ninguna', 'Ninguno');

-- 7. Insertar Odontogramas (Con estados realistas ya guardados para María Rodríguez)
INSERT INTO odontogramas (id_historial, datos_dentales) VALUES
(1, '{"11":{"estado_general":"sano","caras":{"vestibular":"caries","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"12":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"13":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"14":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"15":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"16":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"17":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"18":{"estado_general":"extraccion","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"21":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"22":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"23":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"24":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"25":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"26":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"27":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"28":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"31":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"32":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"33":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"34":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"35":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"36":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"37":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"38":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"41":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"42":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"43":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"44":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"45":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"46":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"47":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}},"48":{"estado_general":"sano","caras":{"vestibular":"sano","lingual":"sano","mesial":"sano","distal":"sano","oclusal":"sano"}} }');

-- 8. Insertar Citas Médicas Dinámicas (Relativas al día de la defensa)
-- Esto asegura que sin importar la fecha en que se ejecute la defensa,
-- los reportes y calendarios muestren datos reales de hoy, ayer y mañana.
INSERT INTO citas (id_paciente, id_usuario, fecha_hora, motivo, estado) VALUES
-- Cita de ayer (completada)
(1, 2, CONCAT(DATE_SUB(CURDATE(), INTERVAL 1 DAY), ' 10:00:00'), 'Extracción pieza 18', 'completada'),
-- Cita de hoy (programada)
(1, 2, CONCAT(CURDATE(), ' 15:30:00'), 'Limpieza Dental General', 'programada'),
-- Cita de mañana (programada)
(2, 3, CONCAT(DATE_ADD(CURDATE(), INTERVAL 1 DAY), ' 09:00:00'), 'Evaluación de caries', 'programada');

-- 9. Insertar Proveedores
INSERT INTO proveedores (id_proveedor, nombre_empresa, nombre_contacto, telefono, email, direccion, estado) VALUES
(1, 'Dental Corp', 'Pedro Pérez', '0991234567', 'ventas@dentalcorp.com', 'Quito, Av. Amazonas N24-12', 1),
(2, 'Insumos Médicos S.A.', 'Lucía Torres', '0987654321', 'contacto@insumosmedicos.com', 'Guayaquil, Av. Orellana 105', 1);

-- 10. Insertar Inventario
INSERT INTO inventario (id_articulo, id_proveedor, nombre, descripcion, cantidad_stock, unidad_medida, precio_unitario) VALUES
(1, 1, 'Resina Compuesta A2', 'Tubo de resina dental para calzas color A2', 50, 'tubos', 12.50),
(2, 2, 'Anestesia Dental 2%', 'Caja de cartuchos de lidocaína con epinefrina', 120, 'cajas', 8.00),
(3, 1, 'Guantes de Látex M', 'Caja de 100 guantes de látex talla mediana', 20, 'cajas', 6.50);
