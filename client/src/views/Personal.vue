<template>
  <div class="flex-1 overflow-auto p-8 relative bg-slate-50/50">
    <header class="flex justify-between items-end mb-6">
      <div>
        <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight">Gestionar Personal</h1>
        <p class="text-sm text-slate-500 font-medium mt-1">Registra, edita y administra las cuentas del personal médico y administrativo.</p>
      </div>
      <button @click="abrirModalCrear" class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-md shadow-blue-200 transition-all flex items-center gap-2 text-sm">
        <span>➕</span> Nuevo Miembro
      </button>
    </header>

    <!-- Barra de Búsqueda -->
    <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-wrap gap-4 items-center shrink-0">
      <div class="flex-1 min-w-[200px]">
        <input 
          v-model="filtroTexto" 
          type="text" 
          placeholder="Buscar por nombre o correo..." 
          class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
        >
      </div>
    </div>

    <!-- Tabla de Personal -->
    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-slate-400 text-xs font-bold uppercase">
              <th class="px-6 py-4">Nombre y Apellido</th>
              <th class="px-6 py-4">Correo Electrónico</th>
              <th class="px-6 py-4">Rol en el Sistema</th>
              <th class="px-6 py-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="personalFiltrado.length === 0">
              <td colspan="4" class="px-6 py-8 text-center text-slate-400 font-medium">
                No se encontraron miembros del personal con esos criterios.
              </td>
            </tr>
            <tr v-for="miembro in personalFiltrado" :key="miembro.id_usuario" class="hover:bg-blue-50/30 transition-colors">
              <td class="px-6 py-4 font-bold text-slate-800">
                {{ miembro.nombre }} {{ miembro.apellido }}
                <span v-if="Number(miembro.id_usuario) === Number(usuarioActualId)" class="ml-2 inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 text-[10px] font-bold border border-blue-100">
                  Tú (Actual)
                </span>
              </td>
              <td class="px-6 py-4">{{ miembro.email }}</td>
              <td class="px-6 py-4">
                <span :class="miembro.rol === 'administrador' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'" class="px-2.5 py-1 rounded-full text-xs font-bold capitalize border">
                  {{ miembro.rol }}
                </span>
              </td>
              <td class="px-6 py-4 text-center space-x-2">
                <button @click="abrirModalEditar(miembro)" class="text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors">
                  ✏️ Editar
                </button>
                <button @click="abrirResetPassword(miembro)" class="text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors">
                  🔑 Clave
                </button>
                <button 
                  v-if="Number(miembro.id_usuario) !== Number(usuarioActualId)"
                  @click="eliminarMiembro(miembro.id_usuario, miembro.nombre)" 
                  class="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal de Formulario -->
    <div v-if="mostrarModal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
        <div class="bg-blue-600 px-6 py-4 flex justify-between items-center">
          <h3 class="text-white font-bold text-lg">
            {{ esEdicion ? '✏️ Editar Miembro' : '➕ Registrar Miembro' }}
          </h3>
          <button @click="cerrarModal" class="text-blue-200 hover:text-white transition-colors text-2xl font-bold">&times;</button>
        </div>

        <form @submit.prevent="guardarFormulario" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Nombre</label>
            <input v-model="form.nombre" type="text" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Apellido</label>
            <input v-model="form.apellido" type="text" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Correo Electrónico</label>
            <input v-model="form.email" type="email" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm">
          </div>
          
          <!-- Contraseña (Solo al crear) -->
          <div v-if="!esEdicion">
            <label class="block text-xs font-bold text-slate-500 mb-1">Contraseña (Mín. 8 caract., letras y números)</label>
            <input v-model="form.password" type="password" required minlength="8" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm" placeholder="Ej: Doctor2026">
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Rol en el Sistema</label>
            <select 
              v-model="form.rol" 
              :disabled="esEdicion && Number(idUsuarioEditando) === Number(usuarioActualId)"
              required 
              class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
            >
              <option value="odontologo">Odontólogo</option>
              <option value="administrador">Administrador</option>
            </select>
            <p v-if="esEdicion && Number(idUsuarioEditando) === Number(usuarioActualId)" class="text-[10px] text-amber-600 mt-1 font-semibold">⚠️ No puedes cambiar tu propio rol para evitar perder el acceso administrativo.</p>
          </div>

          <div class="pt-2 flex gap-3">
            <button type="button" @click="cerrarModal" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-lg transition-colors">Cancelar</button>
            <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition-colors shadow-md">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../services/api';
import Swal from 'sweetalert2';
import { validarPasswordSegura } from '../utils/validaciones';

const personal = ref([]);
const filtroTexto = ref('');
const mostrarModal = ref(false);
const esEdicion = ref(false);
const idUsuarioEditando = ref(null);

const form = ref({
  nombre: '',
  apellido: '',
  email: '',
  password: '',
  rol: 'odontologo'
});

// Obtener el ID del administrador logueado actualmente
const usuarioActual = JSON.parse(localStorage.getItem('usuario') || '{}');
const usuarioActualId = usuarioActual.id_usuario;

const cargarPersonal = async () => {
  try {
    const respuesta = await api.get('/usuarios');
    // Filtramos para NO mostrar clientes (se gestionan en la sección Pacientes)
    personal.value = (respuesta.data || []).filter(u => u.rol !== 'cliente');
  } catch (error) {
    console.error('Error al cargar personal:', error);
    Swal.fire('Error', 'No se pudieron cargar los datos de personal.', 'error');
  }
};

onMounted(() => {
  cargarPersonal();
});

const personalFiltrado = computed(() => {
  if (!filtroTexto.value) return personal.value;
  const busqueda = filtroTexto.value.toLowerCase().trim();
  return personal.value.filter(u => 
    u.nombre.toLowerCase().includes(busqueda) || 
    u.apellido.toLowerCase().includes(busqueda) || 
    u.email.toLowerCase().includes(busqueda)
  );
});

const abrirModalCrear = () => {
  esEdicion.value = false;
  idUsuarioEditando.value = null;
  form.value = {
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    rol: 'odontologo'
  };
  mostrarModal.value = true;
};

const abrirModalEditar = (miembro) => {
  esEdicion.value = true;
  idUsuarioEditando.value = miembro.id_usuario;
  form.value = {
    nombre: miembro.nombre,
    apellido: miembro.apellido,
    email: miembro.email,
    password: '', // No se edita el password aquí
    rol: miembro.rol
  };
  mostrarModal.value = true;
};

const cerrarModal = () => {
  mostrarModal.value = false;
};

const guardarFormulario = async () => {
  // Validación de seguridad para la contraseña si es un nuevo registro
  if (!esEdicion.value && !validarPasswordSegura(form.value.password)) {
    return Swal.fire({
      title: 'Contraseña poco segura',
      text: 'La contraseña debe tener al menos 8 caracteres e incluir letras y números.',
      icon: 'warning',
      confirmButtonColor: '#f59e0b'
    });
  }

  try {
    if (esEdicion.value) {
      // Modificar usuario
      await api.put(`/usuarios/${idUsuarioEditando.value}`, {
        nombre: form.value.nombre,
        apellido: form.value.apellido,
        email: form.value.email,
        rol: form.value.rol
      });
      Swal.fire('¡Éxito!', 'Miembro del personal actualizado.', 'success');
    } else {
      // Registrar nuevo usuario
      await api.post('/usuarios', form.value);
      Swal.fire('¡Éxito!', 'Nuevo miembro registrado con éxito.', 'success');
    }
    cerrarModal();
    cargarPersonal();
  } catch (error) {
    const mensajeError = error.response?.data?.mensaje || 'Error al procesar la solicitud.';
    Swal.fire('Error', mensajeError, 'error');
  }
};

const abrirResetPassword = async (miembro) => {
  const { value: nuevaPassword } = await Swal.fire({
    title: '🔑 Restablecer Contraseña',
    html: `
      <div class="text-left text-xs text-slate-600 mb-4 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <p><strong>Miembro:</strong> ${miembro.nombre} ${miembro.apellido}</p>
        <p><strong>Email:</strong> ${miembro.email}</p>
        <p><strong>Rol:</strong> ${miembro.rol}</p>
      </div>
    `,
    input: 'text',
    inputLabel: 'Nueva contraseña (mínimo 8 caracteres, letras y números):',
    inputPlaceholder: 'Ej: Doctor2026',
    showCancelButton: true,
    confirmButtonText: 'Guardar Nueva Clave',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#3b82f6',
    cancelButtonColor: '#94a3b8',
    inputValidator: (value) => {
      if (!value) {
        return 'Debes ingresar una contraseña';
      }
      if (!validarPasswordSegura(value)) {
        return 'La contraseña debe tener al menos 8 caracteres e incluir letras y números.';
      }
    }
  });

  if (nuevaPassword) {
    try {
      await api.put('/usuarios/reset-password-admin', {
        id_usuario: miembro.id_usuario,
        email: miembro.email,
        nuevaPassword: nuevaPassword.trim()
      });

      Swal.fire({
        title: '¡Contraseña Actualizada!',
        text: `La contraseña de ${miembro.nombre} ha sido cambiada con éxito.`,
        icon: 'success',
        confirmButtonColor: '#3b82f6'
      });
    } catch (error) {
      const mensajeError = error.response?.data?.mensaje || 'Error al cambiar contraseña.';
      Swal.fire('Error', mensajeError, 'error');
    }
  }
};

const eliminarMiembro = async (id, nombre) => {
  const confirmacion = await Swal.fire({
    title: '¿Estás seguro?',
    text: `Eliminarás la cuenta de acceso de ${nombre}. Esta acción no se puede deshacer.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#94a3b8'
  });

  if (confirmacion.isConfirmed) {
    try {
      await api.delete(`/usuarios/${id}`);
      Swal.fire('Eliminado', 'La cuenta ha sido eliminada del sistema.', 'success');
      cargarPersonal();
    } catch (error) {
      const mensajeError = error.response?.data?.mensaje || 'Error al eliminar usuario.';
      Swal.fire('Error', mensajeError, 'error');
    }
  }
};
</script>

<style scoped>
.animate-fade-in-up {
  animation: fadeInUp 0.3s ease-out;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
