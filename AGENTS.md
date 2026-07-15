# Guía de Desarrollo para Agentes - Clínica Odontológica (OdontoPremium)

Este archivo sirve como referencia de contexto, arquitectura, convenciones y mejores prácticas para cualquier agente de IA o desarrollador que trabaje en el proyecto **Clínica Odontológica (OdontoPremium)**.

---

## 🛠️ Arquitectura General del Proyecto

El sistema es una aplicación web de gestión odontológica dividida en dos partes principales:

1. **Backend (API)**:
   - **Tecnología**: Node.js con Express.
   - **Base de Datos**: MySQL con driver de consultas asíncronas (`mysql2/promise`).
   - **Estructura**: Patrón MVC clásico simplificado (Rutas -> Controladores -> Modelos).
   - **Autenticación**: JSON Web Tokens (JWT) y hashing de contraseñas con `bcrypt`.

2. **Frontend (Client)**:
   - **Tecnología**: Vue 3 (Composition API) con Vite como servidor de desarrollo y empaquetador.
   - **Estilos**: Tailwind CSS v4 para diseño responsivo y moderno.
   - **Navegación**: Vue Router con guardias de navegación para protección de rutas según autenticación y roles.
   - **Peticiones**: Axios configurado con una base URL dinámica en `client/src/services/api.js`.
   - **Feedback Visual**: SweetAlert2 para notificaciones e interacciones elegantes.

---

## 📂 Estructura de Directorios

```text
Clinica-Odontologica/
├── client/                 # Frontend en Vue 3
│   ├── src/
│   │   ├── components/     # Componentes interactivos (ej. Odontograma)
│   │   ├── views/          # Vistas (Dashboard, Agenda, Pacientes, etc.)
│   │   ├── router/         # Configuración de Vue Router (index.js)
│   │   ├── services/       # Conexiones HTTP y API (api.js)
│   │   ├── App.vue         # Componente raíz con barra de navegación lateral
│   │   └── main.js         # Entrada de Vue
│   ├── package.json
│   └── vite.config.js
├── config/                 # Configuración de base de datos
│   └── db.js               # Pool de conexiones con mysql2
├── controllers/            # Controladores del backend (Lógica de negocio)
├── models/                 # Modelos del backend (Consultas SQL directas)
├── routes/                 # Rutas de la API Express
├── .env                    # Variables de entorno (puerto, BD)
├── server.js               # Entrada principal del Backend
└── AGENTS.md               # Este archivo de instrucciones (Creado para Agentes de IA y Devs)
```

---

## 📑 Módulos Principales del Sistema

1. **Usuarios y Autenticación**:
   - Registro, login y cambio de contraseña.
   - Roles disponibles: `cliente` (paciente con acceso limitado) y roles administrativos/médicos (ej. `doctor`, `admin`).
2. **Pacientes**:
   - CRUD de pacientes con borrado lógico (`estado = true/false`).
   - El registro de un paciente genera automáticamente una cuenta de usuario con rol `cliente`.
3. **Citas Médicas**:
   - Agendamiento con validación de disponibilidad horaria por odontólogo ("Regla de Oro": no encimar citas programadas).
4. **Odontograma Interactivo**:
   - Visualización interactiva y registro de tratamientos en piezas dentales.
5. **Historial Clínico**:
   - Registro cronológico del estado del paciente.
6. **Proveedores e Inventario**:
   - Gestión de stock e insumos de la clínica.

---

## 📌 Convenciones y Reglas de Desarrollo

### 1. Backend (Express + MySQL)

* **Seguridad contra Inyección SQL**:
  * Utilizar **siempre** consultas preparadas utilizando marcadores de posición (`?`).
  * Ejemplo en modelo:
    ```javascript
    const query = 'SELECT * FROM pacientes WHERE estado = ?';
    const [filas] = await db.execute(query, [estado]);
    ```
* **Transacciones de Base de Datos (Muy Importante)**:
  * Cuando una acción involucre múltiples inserciones o actualizaciones en tablas diferentes (como registrar un paciente que a su vez crea un usuario), se debe usar una transacción explícita para asegurar consistencia atómica ("Todo o Nada").
  * **Patrón de Transacción**:
    1. Obtener la conexión dedicada del pool: `const connection = await db.getConnection();`
    2. Iniciar la transacción: `await connection.beginTransaction();`
    3. Pasar la `connection` como parámetro a los modelos correspondientes.
    4. En caso de éxito: `await connection.commit();`
    5. En caso de error: `await connection.rollback();`
    6. En el bloque `finally`: Liberar la conexión: `connection.release();`
  * Ejemplo en [controllers/pacienteController.js](file:///C:/Users/Jhonni/Desktop/Clinica-Odontologica/controllers/pacienteController.js):
    ```javascript
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        // Operaciones usando connection...
        await connection.commit();
    } catch (error) {
        await connection.rollback();
    } finally {
        connection.release();
    }
    ```

* **Definición y registro de rutas**:
  * Las rutas deben definirse en archivos separados en `routes/` (ej. `pacienteRoutes.js`) y registrarse en `server.js` **SIEMPRE antes** del método `app.listen()`.

### 2. Frontend (Vue 3 + Tailwind CSS v4)

* **Protección de Rutas (Navigation Guards)**:
  * Las vistas protegidas deben contener la propiedad `meta: { requiereAutenticacion: true }` en [client/src/router/index.js](file:///C:/Users/Jhonni/Desktop/Clinica-Odontologica/client/src/router/index.js).
  * Los usuarios con rol `cliente` tienen prohibido entrar a la agenda (`/agenda`) y a la lista completa de pacientes (`/pacientes`). Esto se controla en el guard `beforeEach`.
* **Consumo de API**:
  * Importar y utilizar el cliente Axios de [client/src/services/api.js](file:///C:/Users/Jhonni/Desktop/Clinica-Odontologica/client/src/services/api.js). La URL base es `http://localhost:3000/api`.
* **Notificaciones**:
  * Utilizar `SweetAlert2` (`Swal.fire`) para alertas y confirmaciones del usuario en lugar de `alert()` o `confirm()`.

---

## ⚡ Comandos para Ejecutar el Proyecto

### Backend
1. Ir al directorio raíz: `cd Clinica-Odontologica`
2. Instalar dependencias: `npm install`
3. Iniciar en modo desarrollo: `npm run dev` (ejecuta nodemon sobre `server.js`)
4. Iniciar en modo producción: `npm start`

### Frontend (Client)
1. Ir al directorio client: `cd client`
2. Instalar dependencias: `npm install`
3. Iniciar el servidor local de Vite: `npm run dev`
4. Generar build de producción: `npm run build`

---

## ⚙️ Configuración del Entorno (.env)

El archivo `.env` en la raíz debe contener las siguientes variables:
```env
PORT=3000
DB_HOST=localhost
DB_USER=nombre_usuario
DB_PASSWORD=contraseña_bd
DB_NAME=clinica_odontologica
```
