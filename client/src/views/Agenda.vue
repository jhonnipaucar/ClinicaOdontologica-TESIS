<template>
  <div class="flex-1 overflow-auto p-8 relative">
    
    <header class="flex justify-between items-end mb-6">
      <div>
        <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight">Agenda Virtual</h1>
        <p class="text-sm text-slate-500 font-medium mt-1">Control de turnos, horarios y citas médicas del día.</p>
      </div>
      <button @click="prepararNuevaCita" class="px-5 py-2.5 text-sm bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg shadow-[0_4px_14px_0_rgba(59,130,246,0.39)] transition-all">
        + Nueva Cita
      </button>
    </header>

    <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-wrap gap-4 items-center">
      <div class="flex-1 min-w-[220px]">
        <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">Buscar Cita</label>
        <input 
          v-model="busquedaAgenda" 
          type="text" 
          placeholder="Buscar por paciente, cédula o motivo..." 
          class="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
        >
      </div>

      <div class="w-full sm:w-auto min-w-[170px]">
        <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">Estado</label>
        <select 
          v-model="filtroEstado" 
          class="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white text-slate-700 font-medium"
        >
          <option value="">Todas (Recientes a Antiguas)</option>
          <option value="programada">Programadas / Pendientes</option>
          <option value="completada">Completadas</option>
          <option value="cancelada">Canceladas</option>
        </select>
      </div>

      <div class="w-full sm:w-auto">
        <label class="block text-xs font-bold text-slate-500 mb-1 uppercase">Día de la Cita</label>
        <input 
          v-model="fechaAgenda" 
          type="date" 
          class="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-slate-600"
        >
      </div>

      <div class="w-full sm:w-auto self-end">
        <button 
          @click="limpiarFiltrosAgenda" 
          class="h-[38px] px-4 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg font-semibold transition-all flex items-center text-sm"
        >
          ✖ Limpiar
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <div class="lg:col-span-2 space-y-4">
        <h2 class="text-base font-bold text-slate-700 mb-2">Próximas Citas</h2>
        
        <div v-if="citasFiltradas.length === 0" class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 font-medium shadow-sm">
          No se encontraron citas con estos filtros.
        </div>

        <div v-for="cita in citasFiltradas" :key="cita.id_cita" class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex justify-between items-center hover:border-blue-200 transition-all">
          <div class="flex gap-4 items-center">
            <div class="bg-blue-50 text-blue-600 font-bold p-3 rounded-xl text-center min-w-[75px]">
              <p class="text-sm uppercase font-black">{{ formatearHoraVisual(cita.fecha_hora) }}</p>
              <p class="text-[10px] text-blue-400 font-medium mt-0.5">{{ formatearFechaVisual(cita.fecha_hora) }}</p>
            </div>
            
            <div>
              <h3 class="font-bold text-slate-800 text-base flex flex-wrap items-center gap-2">
                <span>{{ cita.paciente_nombre }} {{ cita.paciente_apellido }}</span>
                <span v-if="cita.paciente_cedula" class="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                  C.I. {{ cita.paciente_cedula }}
                </span>
              </h3>
              <p class="text-xs text-slate-400 font-medium mt-0.5">Motivo: {{ cita.motivo }}</p>
              <p class="text-[10px] text-slate-400 font-medium mt-0.5">Dr/a: {{ cita.odontologo_nombre || 'No asignado' }}</p>
            </div>
          </div>
          
          <div class="flex flex-col items-end gap-2">
            <span :class="{
              'bg-blue-100 text-blue-700': cita.estado === 'programada',
              'bg-emerald-100 text-emerald-700': cita.estado === 'completada',
              'bg-red-100 text-red-700': cita.estado === 'cancelada'
            }" class="px-3 py-1 rounded-full text-xs font-bold capitalize">
              {{ cita.estado || 'programada' }}
            </span>
            
            <div class="space-x-2">
              <button @click="prepararEdicion(cita)" class="text-[11px] font-bold text-blue-500 hover:text-blue-700">Editar</button>
              <button @click="eliminarCita(cita.id_cita)" class="text-[11px] font-bold text-red-400 hover:text-red-600">Borrar</button>
            </div>
          </div>
        </div>

      </div>

      <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-fit">
        <h3 class="font-bold text-slate-800 text-base mb-4">Resumen de Agenda</h3>
        <div class="border-t border-slate-100 pt-4 space-y-3">
          <div class="flex justify-between text-xs font-medium text-slate-500">
            <span>Total Citas (Filtro Actual):</span>
            <span class="font-bold text-slate-700">{{ citasFiltradas.length }}</span>
          </div>
        </div>
      </div>

    </div>

    <!-- MODAL DE LA CITA -->
    <div v-if="mostrarModal" class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        
        <div class="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 class="font-bold text-lg text-slate-800">
            {{ modoEdicion ? 'Actualizar Cita' : 'Agendar Nueva Cita' }}
          </h3>
          <button @click="cerrarModal" class="text-slate-400 hover:text-red-500 font-bold text-xl">&times;</button>
        </div>

        <form @submit.prevent="guardarCita" class="p-6 space-y-4">
          
          <div v-if="!modoEdicion" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Seleccionar Paciente</label>
              <select v-model="formulario.id_paciente" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm bg-white">
                <option value="" disabled>Elige un paciente del directorio...</option>
                <option v-for="paciente in pacientes" :key="paciente.id_paciente" :value="paciente.id_paciente">
                  {{ paciente.nombre }} {{ paciente.apellido }} - {{ paciente.cedula }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Odontólogo a Cargo</label>
              <select v-model="formulario.id_usuario" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm bg-white">
                <option value="" disabled>Elige el doctor...</option>
                <option v-for="usuario in doctores" :key="usuario.id_usuario" :value="usuario.id_usuario">
                  Dr. {{ usuario.nombre }} {{ usuario.apellido }}
                </option>
              </select>
            </div>
          </div>

          <div v-if="modoEdicion">
            <label class="block text-xs font-bold text-slate-500 mb-1">Estado de la Cita</label>
            <select v-model="formulario.estado" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm bg-white">
              <option value="programada">Programada</option>
              <option value="completada">Completada</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </div>

          <!-- 🌟 NUEVO: Fechas y Horas en campos separados y dinámicos -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Día de la consulta</label>
              <input v-model="formulario.fecha" type="date" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm">
            </div>
            
            <div>
              <label class="block text-xs font-bold text-slate-500 mb-1">Horario Disponible</label>
              <!-- Deshabilitado si no ha elegido fecha o doctor -->
              <select v-model="formulario.hora" :disabled="!formulario.fecha || !formulario.id_usuario" required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm bg-white disabled:bg-slate-100 disabled:text-slate-400">
                <option value="" disabled>{{ (!formulario.fecha || !formulario.id_usuario) ? 'Elige doctor y fecha primero' : 'Selecciona una hora...' }}</option>
                <option v-for="hora in horariosDisponibles" :key="hora" :value="hora">
                  {{ hora }}
                </option>
              </select>
              <p v-if="formulario.fecha && formulario.id_usuario && horariosDisponibles.length === 0" class="text-[10px] text-red-500 mt-1 font-bold">Agenda llena para este día.</p>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Motivo de la consulta</label>
            <input v-model="formulario.motivo" type="text" placeholder="Ej: Profilaxis, Calza de Resina, etc." required class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm">
          </div>

          <div class="pt-4 flex justify-end gap-3">
            <button type="button" @click="cerrarModal" class="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
            <button type="submit" class="px-4 py-2 text-sm font-bold text-white bg-blue-500 hover:bg-blue-600 rounded-lg shadow-sm">
              {{ modoEdicion ? 'Guardar Cambios' : 'Agendar Cita' }}
            </button>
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

const citas = ref([]);
const pacientes = ref([]);
const usuarios = ref([]);

const busquedaAgenda = ref('');
const fechaAgenda = ref('');
const filtroEstado = ref('');

const doctores = computed(() => {
  return usuarios.value.filter(u => u.rol !== 'cliente');
});

const mostrarModal = ref(false);
const modoEdicion = ref(false);
const citaIdSeleccionada = ref(null);

// 🌟 CAMBIO: Separamos fecha_hora en dos variables distintas (fecha y hora)
const formulario = ref({
  id_paciente: '',
  id_usuario: '',
  fecha: '',
  hora: '',
  motivo: '',
  estado: 'programada'
});

// ==========================================
// 🌟 NUEVA LÓGICA: MOTOR DE HORARIOS
// ==========================================

// 1. Horarios fijos de la clínica (Ej: 08:00 a 17:30, intervalos de 30 min)
const matrizHorarios = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30'
];

// 2. Propiedad computada que analiza las citas existentes y devuelve solo las horas libres
const horariosDisponibles = computed(() => {
  if (!formulario.value.id_usuario || !formulario.value.fecha) return [];

  // Filtramos para encontrar las citas que ya tiene el doctor en la fecha seleccionada
  const citasDelDia = citas.value.filter(cita => {
    // Si estamos editando, no contamos la propia cita actual como "ocupada"
    if (modoEdicion.value && cita.id_cita === citaIdSeleccionada.value) return false;

    // Extraemos el ID del doctor y el estado
    const coincideDoctor = cita.id_usuario === formulario.value.id_usuario;
    const citaActiva = cita.estado !== 'cancelada';

    // Normalizamos la fecha de la base de datos para comparar
    const fechaCita = new Date(cita.fecha_hora);
    fechaCita.setMinutes(fechaCita.getMinutes() - fechaCita.getTimezoneOffset());
    const fechaStr = fechaCita.toISOString().split('T')[0];
    
    const coincideFecha = fechaStr === formulario.value.fecha;

    return coincideDoctor && coincideFecha && citaActiva;
  });

  // Extraemos únicamente el texto de las horas (Ej: "09:30") de esas citas ocupadas
  const horasOcupadas = citasDelDia.map(cita => {
    const d = new Date(cita.fecha_hora);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(11, 16);
  });

  // Retornamos la matriz original, pero filtrando aquellas que NO existan en horasOcupadas
  return matrizHorarios.filter(hora => !horasOcupadas.includes(hora));
});


// ==========================================
// LÓGICA DE LA TABLA Y BÚSQUEDA
// ==========================================
const citasFiltradas = computed(() => {
  // Ordenamos de la cita más reciente a la más antigua
  const listaOrdenada = [...citas.value].sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora));

  return listaOrdenada.filter(cita => {
    const texto = busquedaAgenda.value.toLowerCase();
    
    const nombrePaciente = cita.paciente_nombre ? cita.paciente_nombre.toLowerCase() : '';
    const apellidoPaciente = cita.paciente_apellido ? cita.paciente_apellido.toLowerCase() : '';
    const cedulaPaciente = cita.paciente_cedula ? String(cita.paciente_cedula).toLowerCase() : '';
    const motivo = cita.motivo ? cita.motivo.toLowerCase() : '';

    const coincideTexto = nombrePaciente.includes(texto) || 
                          apellidoPaciente.includes(texto) || 
                          cedulaPaciente.includes(texto) || 
                          motivo.includes(texto);
    const coincideFecha = fechaAgenda.value ? cita.fecha_hora?.startsWith(fechaAgenda.value) : true;
    const coincideEstado = filtroEstado.value ? cita.estado === filtroEstado.value : true;

    return coincideTexto && coincideFecha && coincideEstado;
  });
});

const limpiarFiltrosAgenda = () => {
  busquedaAgenda.value = '';
  fechaAgenda.value = '';
  filtroEstado.value = '';
};

// Formateadores visuales para las tarjetas
const formatearHoraVisual = (cadenaFecha) => {
  if (!cadenaFecha) return '--:--';
  const fecha = new Date(cadenaFecha);
  if (isNaN(fecha.getTime())) return 'Error';
  return fecha.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: true });
};

const formatearFechaVisual = (cadenaFecha) => {
  if (!cadenaFecha) return '---';
  const fecha = new Date(cadenaFecha);
  if (isNaN(fecha.getTime())) return '---';
  return fecha.toLocaleDateString('es-EC', { day: '2-digit', month: 'short' });
};

// --- PETICIONES AL BACKEND ---
const cargarDatosBase = async () => {
  try {
    const [resCitas, resPacientes, resUsuarios] = await Promise.all([
      api.get('/citas').catch(() => ({ data: [] })),
      api.get('/pacientes').catch(() => ({ data: [] })),
      api.get('/usuarios').catch(() => ({ data: [] }))
    ]);
    
    citas.value = resCitas.data;
    pacientes.value = resPacientes.data;
    usuarios.value = resUsuarios.data;
  } catch (error) {
    console.error("Error cargando la agenda:", error);
  }
};

// --- CONTROLADORES DEL MODAL ---
const limpiarFormulario = () => {
  formulario.value = { id_paciente: '', id_usuario: '', fecha: '', hora: '', motivo: '', estado: 'programada' };
  modoEdicion.value = false;
  citaIdSeleccionada.value = null;
};

const cerrarModal = () => {
  mostrarModal.value = false;
  limpiarFormulario();
};

const prepararNuevaCita = () => {
  limpiarFormulario();
  mostrarModal.value = true;
};

const prepararEdicion = (cita) => {
  modoEdicion.value = true;
  citaIdSeleccionada.value = cita.id_cita;
  
  // 🌟 CAMBIO: Descomponemos el string ISO de la BD para llenar nuestros dos campos (fecha y hora)
  const fechaObj = new Date(cita.fecha_hora);
  fechaObj.setMinutes(fechaObj.getMinutes() - fechaObj.getTimezoneOffset());
  const isoCompleto = fechaObj.toISOString();

  formulario.value = {
    id_paciente: cita.id_paciente,
    id_usuario: cita.id_usuario,
    fecha: isoCompleto.split('T')[0],      // Toma "2026-05-12"
    hora: isoCompleto.slice(11, 16),       // Toma "14:30"
    motivo: cita.motivo,
    estado: cita.estado || 'programada'
  };
  
  mostrarModal.value = true;
};

// --- CREAR Y ACTUALIZAR ---
const guardarCita = async () => {
  try {
    // 🌟 CAMBIO: Unimos la fecha y hora seleccionada en un solo string para enviarlo a MySQL
    const fechaHoraUnificada = `${formulario.value.fecha}T${formulario.value.hora}:00`;

    if (modoEdicion.value) {
      await api.put(`/citas/${citaIdSeleccionada.value}`, {
        fecha_hora: fechaHoraUnificada,
        motivo: formulario.value.motivo,
        estado: formulario.value.estado
      });
      Swal.fire({ title: '¡Actualizada!', text: 'La cita fue modificada.', icon: 'success', confirmButtonColor: '#3b82f6' });
    } else {
      await api.post('/citas', {
        id_paciente: formulario.value.id_paciente,
        id_usuario: formulario.value.id_usuario,
        fecha_hora: fechaHoraUnificada,
        motivo: formulario.value.motivo,
        estado: formulario.value.estado
      });
      Swal.fire({ title: '¡Agendada!', text: 'La nueva cita fue guardada con éxito.', icon: 'success', confirmButtonColor: '#3b82f6' });
    }
    
    cerrarModal();          
    cargarDatosBase();     
  } catch (error) {
    console.error("Error al guardar cita:", error);
    const mensajeError = error.response?.data?.mensaje || 'No se pudo procesar la solicitud.';
    Swal.fire({ title: 'No se pudo agendar', text: mensajeError, icon: 'warning', confirmButtonColor: '#f59e0b' });
  }
};

// --- ELIMINAR ---
const eliminarCita = async (id) => {
  const confirmacion = await Swal.fire({
    title: '¿Cancelar Cita?',
    text: "Se eliminará el turno del sistema. ¿Deseas continuar?",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#94a3b8',
    confirmButtonText: 'Sí, borrar',
    cancelButtonText: 'Mantener cita'
  });

  if (confirmacion.isConfirmed) {
    try {
      await api.delete(`/citas/${id}`);
      cargarDatosBase(); 
      Swal.fire({ title: '¡Borrada!', text: 'La cita fue eliminada del calendario.', icon: 'success', confirmButtonColor: '#3b82f6' });
    } catch (error) {
      console.error("Error al eliminar:", error);
      Swal.fire({ title: 'Error', text: 'No se pudo eliminar la cita.', icon: 'error', confirmButtonColor: '#3b82f6' });
    }
  }
};

onMounted(() => {
  cargarDatosBase();
});
</script>