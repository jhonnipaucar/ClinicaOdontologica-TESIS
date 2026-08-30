<template>
  <div class="p-6 h-full flex flex-col bg-slate-50/50 overflow-y-auto">
    
    <!-- Encabezado de la Pantalla -->
    <div class="flex justify-between items-center mb-6 shrink-0">
      <div>
        <h1 class="text-2xl font-extrabold text-slate-800">Directorio de Pacientes</h1>
        <p class="text-sm text-slate-500 mt-1">Gestiona los historiales y cuentas de acceso de la clínica.</p>
      </div>
      
      <!-- Contenedor de Botones -->
      <div class="flex gap-3 items-center">
        <!-- BOTÓN FILTRO DE SOLICITUDES CLAVE -->
        <button 
          v-if="esAdministrador && solicitudesReset.length > 0" 
          @click="alternarFiltroSolicitudes" 
          :class="viendoSoloSolicitudes ? 'bg-amber-600 text-white shadow-md' : 'bg-amber-100 text-amber-800 hover:bg-amber-200'" 
          class="px-4 py-2.5 rounded-xl font-extrabold transition-all text-sm flex items-center gap-2 border border-amber-300 animate-pulse"
        >
          <span>🔑</span> Solicitudes Clave ({{ solicitudesReset.length }})
        </button>

        <!-- BOTÓN DE ALTERNANCIA -->
        <button @click="alternarVista" :class="viendoArchivados ? 'bg-slate-700 text-white hover:bg-slate-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'" class="px-4 py-2.5 rounded-xl font-bold transition-all text-sm flex items-center gap-2 border border-slate-200">
          <span>{{ viendoArchivados ? '📁 Ver Activos' : '📂 Ver Archivados' }}</span>
        </button>

        <button v-if="!viendoArchivados" @click="abrirModalCrear" class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-md shadow-blue-200 transition-all flex items-center gap-2 text-sm">
          <span>➕</span> Nuevo Paciente
        </button>
      </div>
    </div>

    <!-- 🌟 NUEVO: Barra de Filtros Reactiva -->
    <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-wrap gap-4 items-center shrink-0">
      <div class="flex-1 min-w-[250px]">
        <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">Buscar Paciente</label>
        <input 
          v-model="filtroTexto" 
          type="text" 
          placeholder="Buscar por nombre, apellido o cédula..." 
          class="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
        >
      </div>

      <div class="w-full sm:w-auto">
        <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">Filtrar por Nacimiento</label>
        <input 
          v-model="filtroFecha" 
          type="date" 
          class="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-slate-600"
        >
      </div>

      <div class="w-full sm:w-auto self-end">
        <button 
          @click="limpiarFiltrosPacientes" 
          class="h-[38px] px-4 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg font-semibold transition-all flex items-center text-sm"
        >
          ✖ Limpiar
        </button>
      </div>
    </div>

    <!-- Tabla de Pacientes -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 flex-1 overflow-hidden flex flex-col min-h-[400px]">
      <div class="overflow-x-auto overflow-y-auto flex-1">
        <table class="w-full text-left text-sm whitespace-nowrap">
          <thead class="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 sticky top-0 z-10">
            <tr>
              <th class="px-6 py-4">Cédula</th>
              <th class="px-6 py-4">Paciente</th>
              <th class="px-6 py-4">Teléfono</th>
              <th class="px-6 py-4">Email</th>
              <th class="px-6 py-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-slate-700">
            <tr v-if="pacientesFiltrados.length === 0">
              <td colspan="5" class="px-6 py-8 text-center text-slate-400 font-medium">
                No se encontraron pacientes con esos criterios.
              </td>
            </tr>
            <tr v-for="paciente in pacientesFiltrados" :key="paciente.id_paciente" class="hover:bg-blue-50/30 transition-colors">
              <td class="px-6 py-4 font-mono text-slate-500">{{ paciente.cedula }}</td>
              <td class="px-6 py-4 font-bold text-slate-800">
                <span>{{ paciente.nombre }} {{ paciente.apellido }}</span>
                <span v-if="esAdministrador && tieneSolicitudPendiente(paciente)" class="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold animate-pulse border border-amber-200">
                  🔑 Solicitó cambio de clave
                </span>
              </td>
              <td class="px-6 py-4">{{ paciente.telefono || 'N/A' }}</td>
              <td class="px-6 py-4">{{ paciente.email }}</td>
              <td class="px-6 py-4 text-center space-x-2">
                
                <!-- Botón para abrir el Odontograma -->
                <button @click="abrirOdontograma(paciente)" class="text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors">
                  🦷 Historial
                </button>

                <!-- Botón para Editar Paciente -->
                <button @click="abrirModalEditar(paciente)" title="Editar Paciente" class="text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors">
                  ✏️ Editar
                </button>

                <!-- Botón para Cambiar Contraseña (Admin) -->
                <button v-if="esAdministrador" @click="abrirResetPasswordAdmin(paciente)" title="Restablecer Contraseña" class="text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors">
                  🔑 Clave
                </button>

                <!-- 🌟 NUEVO: Botón archivar se oculta si estamos viendo archivados -->
                <button v-if="!viendoArchivados" @click="eliminarPaciente(paciente.id_paciente)" class="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors">
                  Archivar
                </button>

                <!-- 🌟 NUEVO: Botón Restaurar (Solo visible para inactivos) -->
                <button v-else @click="reactivarPaciente(paciente.id_paciente)" class="text-emerald-600 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors">
                  Restaurar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Flotante para Registrar Paciente -->
    <div v-if="mostrarModal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
        <div class="bg-blue-600 px-6 py-4 flex justify-between items-center">
          <h3 class="text-white font-bold text-lg">{{ esEdicion ? '✏️ Editar Datos del Paciente' : 'Registrar Nuevo Paciente' }}</h3>
          <button @click="cerrarModal" class="text-blue-200 hover:text-white transition-colors text-2xl font-bold">&times;</button>
        </div>
        <form @submit.prevent="guardarPaciente" class="p-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Cédula de Identidad *</label>
              <input v-model="form.cedula" type="text" maxlength="10" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 text-sm font-mono placeholder-slate-300" placeholder="Ej: 1712345678">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Correo Electrónico *</label>
              <input v-model="form.email" type="email" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 text-sm placeholder-slate-300" placeholder="paciente@correo.com">
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Nombres *</label>
              <input v-model="form.nombre" type="text" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 text-sm">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Apellidos *</label>
              <input v-model="form.apellido" type="text" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 text-sm">
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Celular</label>
              <input v-model="form.telefono" type="text" maxlength="10" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 text-sm font-mono placeholder-slate-300" placeholder="09XXXXXXXX (Opcional)">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Fecha de Nacimiento *</label>
              <input v-model="form.fecha_nacimiento" type="date" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 text-sm text-slate-600">
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Dirección Domiciliaria</label>
            <input v-model="form.direccion" type="text" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 text-sm" placeholder="Sector, Calle Principal y Secundaria">
          </div>
          <div class="pt-4 flex gap-3 border-t border-slate-100 mt-2">
            <button type="button" @click="cerrarModal" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl transition-colors">Cancelar</button>
            <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl transition-colors shadow-md">{{ esEdicion ? 'Actualizar Paciente' : 'Guardar Paciente' }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL DEL ODONTOGRAMA -->
    <div v-if="mostrarModalOdontograma" class="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col animate-fade-in-up overflow-hidden">
        <div class="bg-slate-800 px-6 py-4 flex justify-between items-center shrink-0 shadow-md z-20">
          <div>
            <h3 class="text-white font-bold text-lg flex items-center gap-2">
              <span>🦷</span> Expediente Dental
            </h3>
            <p class="text-slate-300 text-xs mt-1">
              Paciente: <span class="font-bold text-white">{{ pacienteSeleccionado?.nombre }} {{ pacienteSeleccionado?.apellido }}</span> 
              (C.I. {{ pacienteSeleccionado?.cedula }})
            </p>
          </div>
          <button @click="cerrarOdontograma" class="text-slate-400 hover:text-white transition-colors text-3xl font-bold">&times;</button>
        </div>
        <div class="flex-1 overflow-y-auto p-6 bg-slate-50">
          <OdontogramaInteractivo :paciente="pacienteSeleccionado" />
        </div>
        <div class="p-4 bg-white border-t border-slate-200 flex justify-end shrink-0 z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
           <button @click="cerrarOdontograma" class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-2.5 rounded-xl font-bold transition-colors shadow-sm">Cerrar Expediente</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'; 
import api from '../services/api';
import Swal from 'sweetalert2';
import { validarCedulaEcuatoriana } from '../utils/validaciones';
import OdontogramaInteractivo from '../components/OdontogramaInteractivo.vue';

// Control de Roles
const usuarioGuardado = JSON.parse(localStorage.getItem('usuario') || '{}');
const esAdministrador = computed(() => usuarioGuardado.rol === 'administrador');

const pacientes = ref([]);
const mostrarModal = ref(false);
const esEdicion = ref(false);
const idPacienteEditando = ref(null);
const mostrarModalOdontograma = ref(false);
const pacienteSeleccionado = ref(null);
const viendoArchivados = ref(false);
const viendoSoloSolicitudes = ref(false);

const filtroTexto = ref('');
const filtroFecha = ref('');

const solicitudesReset = ref([]);

const form = ref({
  cedula: '',
  nombre: '',
  apellido: '',
  email: '',
  telefono: '',
  fecha_nacimiento: '',
  direccion: ''
});

onMounted(() => {
  cargarPacientes();
  cargarSolicitudesReset();
});

const alternarFiltroSolicitudes = () => {
  viendoSoloSolicitudes.value = !viendoSoloSolicitudes.value;
};

const cargarSolicitudesReset = async () => {
  try {
    const respuesta = await api.get('/usuarios/solicitudes-reset');
    solicitudesReset.value = respuesta.data || [];
  } catch (error) {
    solicitudesReset.value = [];
  }
};

const tieneSolicitudPendiente = (paciente) => {
  if (!paciente) return false;
  return solicitudesReset.value.some(s => 
    (paciente.id_usuario && Number(s.id_usuario) === Number(paciente.id_usuario)) ||
    (paciente.email && s.email && s.email.toLowerCase() === paciente.email.toLowerCase())
  );
};

const abrirResetPasswordAdmin = async (paciente) => {
  if (!esAdministrador.value) {
    return Swal.fire({
      title: 'Acceso Denegado',
      text: 'Solo el administrador puede restablecer contraseñas.',
      icon: 'error',
      confirmButtonColor: '#ef4444'
    });
  }
  
  const solicitud = solicitudesReset.value.find(s => 
    (paciente.id_usuario && Number(s.id_usuario) === Number(paciente.id_usuario)) ||
    (paciente.email && s.email && s.email.toLowerCase() === paciente.email.toLowerCase())
  );
  
  const { value: nuevaPassword } = await Swal.fire({
    title: '🔑 Restablecer Contraseña',
    html: `
      <div class="text-left text-xs text-slate-600 mb-4 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <p><strong>Paciente:</strong> ${paciente.nombre} ${paciente.apellido}</p>
        <p><strong>Cédula:</strong> ${paciente.cedula}</p>
        <p><strong>Email:</strong> ${paciente.email}</p>
        ${solicitud ? '<p class="text-amber-700 font-bold bg-amber-100 p-2 rounded-lg mt-2 border border-amber-200">⚠️ Este paciente solicitó restablecer su clave.</p>' : ''}
      </div>
    `,
    input: 'text',
    inputLabel: 'Nueva contraseña (mínimo 8 caracteres, letras y números):',
    inputValue: `${paciente.cedula}A1`,
    inputPlaceholder: 'Ej: 1712345678A1',
    showCancelButton: true,
    confirmButtonText: 'Guardar Nueva Clave',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#3b82f6',
    cancelButtonColor: '#94a3b8',
    inputValidator: (value) => {
      if (!value) {
        return 'Debes ingresar una contraseña';
      }
      const tieneLetra = /[a-zA-Z]/.test(value);
      const tieneNumero = /\d/.test(value);
      if (value.trim().length < 8 || !tieneLetra || !tieneNumero) {
        return 'La contraseña debe tener al menos 8 caracteres e incluir letras y números.';
      }
    }
  });

  if (nuevaPassword) {
    try {
      await api.put('/usuarios/reset-password-admin', {
        id_usuario: paciente.id_usuario,
        email: paciente.email,
        nuevaPassword: nuevaPassword.trim()
      });

      Swal.fire({
        title: '¡Contraseña Actualizada!',
        text: `La nueva contraseña de ${paciente.nombre} ha sido guardada.`,
        icon: 'success',
        confirmButtonColor: '#3b82f6'
      });

      cargarPacientes();
      cargarSolicitudesReset();
    } catch (error) {
      const mensajeError = error.response?.data?.mensaje || 'Error al restablecer la contraseña.';
      Swal.fire('Error', mensajeError, 'error');
    }
  }
};

const pacientesFiltrados = computed(() => {
  const textoBusqueda = filtroTexto.value.trim().toLowerCase();
  
  return pacientes.value.filter(paciente => {
    const coincideFecha = filtroFecha.value ? paciente.fecha_nacimiento?.startsWith(filtroFecha.value) : true;
    const coincideSolicitud = viendoSoloSolicitudes.value ? tieneSolicitudPendiente(paciente) : true;

    if (!textoBusqueda) {
      return coincideFecha && coincideSolicitud;
    }

    const nombre = paciente.nombre ? paciente.nombre.toLowerCase() : '';
    const apellido = paciente.apellido ? paciente.apellido.toLowerCase() : '';
    const cedula = paciente.cedula ? String(paciente.cedula) : '';
    const email = paciente.email ? paciente.email.toLowerCase() : '';

    const textoCompleto = `${nombre} ${apellido} ${cedula} ${email}`;
    const terminos = textoBusqueda.split(/\s+/);

    const coincideTexto = terminos.every(termino => textoCompleto.includes(termino));

    return coincideTexto && coincideFecha && coincideSolicitud;
  });
});

const limpiarFiltrosPacientes = () => {
  filtroTexto.value = '';
  filtroFecha.value = '';
  viendoSoloSolicitudes.value = false;
};

const cargarPacientes = async () => {
  try {
    const ruta = viendoArchivados.value ? '/pacientes/inactivos' : '/pacientes';
    const respuesta = await api.get(ruta);
    pacientes.value = respuesta.data;
  } catch (error) {
    console.error('Error al cargar pacientes:', error);
  }
};

const alternarVista = () => {
  viendoArchivados.value = !viendoArchivados.value;
  cargarPacientes();
};

const abrirModal = () => {
  abrirModalCrear();
};

const abrirModalCrear = () => {
  esEdicion.value = false;
  idPacienteEditando.value = null;
  form.value = { cedula: '', nombre: '', apellido: '', email: '', telefono: '', fecha_nacimiento: '', direccion: '' };
  mostrarModal.value = true;
};

const abrirModalEditar = (paciente) => {
  esEdicion.value = true;
  idPacienteEditando.value = paciente.id_paciente;
  let fechaNac = '';
  if (paciente.fecha_nacimiento) {
    fechaNac = String(paciente.fecha_nacimiento).split('T')[0];
  }
  form.value = {
    cedula: paciente.cedula || '',
    nombre: paciente.nombre || '',
    apellido: paciente.apellido || '',
    email: paciente.email || '',
    telefono: paciente.telefono || '',
    fecha_nacimiento: fechaNac,
    direccion: paciente.direccion || ''
  };
  mostrarModal.value = true;
};

const cerrarModal = () => {
  mostrarModal.value = false;
};

const abrirOdontograma = (paciente) => {
  pacienteSeleccionado.value = paciente; 
  mostrarModalOdontograma.value = true; 
};

const cerrarOdontograma = () => {
  mostrarModalOdontograma.value = false;
  setTimeout(() => {
    pacienteSeleccionado.value = null; 
  }, 300);
};

const guardarPaciente = async () => {
  if (!validarCedulaEcuatoriana(form.value.cedula)) {
    return Swal.fire('Cédula Inválida', 'El número de cédula ingresado no es correcto.', 'error');
  }

  if (form.value.telefono && form.value.telefono.trim() !== '') {
    const regexCelular = /^09\d{8}$/;
    if (!regexCelular.test(form.value.telefono.trim())) {
      return Swal.fire('Teléfono Inválido', 'El celular debe empezar con 09 y tener exactamente 10 números.', 'error');
    }
  }

  const fechaSeleccionada = new Date(form.value.fecha_nacimiento);
  const fechaActual = new Date();
  fechaSeleccionada.setMinutes(fechaSeleccionada.getMinutes() + fechaSeleccionada.getTimezoneOffset());

  if (fechaSeleccionada > fechaActual) {
    return Swal.fire('Fecha Inválida', 'La fecha de nacimiento no puede ser en el futuro.', 'error');
  }
  if (fechaSeleccionada.getFullYear() < 1900) {
    return Swal.fire('Fecha Inválida', 'Por favor ingresa un año de nacimiento válido.', 'error');
  }

  try {
    if (esEdicion.value) {
      await api.put(`/pacientes/${idPacienteEditando.value}`, form.value);
      Swal.fire({ title: '¡Paciente Actualizado!', text: 'Los datos del paciente han sido actualizados con éxito.', icon: 'success', confirmButtonColor: '#3b82f6' });
    } else {
      await api.post('/pacientes', form.value);
      Swal.fire({ title: '¡Paciente Guardado!', text: 'Se ha creado la historia clínica y su cuenta de acceso.', icon: 'success', confirmButtonColor: '#3b82f6' });
    }
    cerrarModal();
    cargarPacientes();
  } catch (error) {
    const mensajeError = error.response?.data?.mensaje || 'Error al procesar la solicitud';
    Swal.fire('Error del Sistema', mensajeError, 'error');
  }
};

// 🌟 CAMBIO: Se ajustaron los textos de esta función para hablar de "Archivar"
const eliminarPaciente = async (id) => {
  const confirmacion = await Swal.fire({
    title: '¿Archivar Paciente?',
    text: "El paciente perderá acceso al sistema y se moverá a la lista de archivados.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#94a3b8',
    confirmButtonText: 'Sí, archivar',
    cancelButtonText: 'Cancelar'
  });

  if (confirmacion.isConfirmed) {
    try {
      await api.delete(`/pacientes/${id}`);
      Swal.fire('Archivado', 'El paciente ha sido archivado.', 'success');
      cargarPacientes();
    } catch (error) {
      const mensajeError = error.response?.data?.mensaje || 'No se pudo archivar al paciente.';
      Swal.fire('No se pudo archivar', mensajeError, 'warning');
    }
  }
};

// 🌟 NUEVA FUNCIÓN: Reactivar paciente inactivo
const reactivarPaciente = async (id) => {
  const confirmacion = await Swal.fire({
    title: '¿Restaurar Paciente?',
    text: "El paciente volverá a aparecer en la lista principal y recuperará su acceso al sistema.",
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#10b981',
    cancelButtonColor: '#94a3b8',
    confirmButtonText: 'Sí, restaurar',
    cancelButtonText: 'Cancelar'
  });

  if (confirmacion.isConfirmed) {
    try {
      await api.put(`/pacientes/${id}/activar`);
      Swal.fire('¡Restaurado!', 'El paciente está activo nuevamente.', 'success');
      cargarPacientes();
    } catch (error) {
      Swal.fire('Error', 'No se pudo restaurar al paciente.', 'error');
    }
  }
};
</script>

<style scoped>
.animate-fade-in-up {
  animation: fadeInUp 0.4s ease-out;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
</style>