<template>
  <div class="flex-1 overflow-auto p-8 relative bg-slate-50/50">
    
    <header class="flex justify-between items-end mb-6">
      <div>
        <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight">
          {{ esPersonal ? 'Panel de Control' : 'Mi Portal Dental' }}
        </h1>
        <p class="text-sm text-slate-500 font-medium mt-1">
          {{ esPersonal ? 'Bienvenido al ecosistema de gestión dental premium.' : 'Revisa tus próximos turnos y tu historial clínico.' }}
        </p>
      </div>
      
      <router-link v-if="esPersonal" to="/agenda" class="px-5 py-2.5 text-sm bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg shadow-[0_4px_14px_0_rgba(59,130,246,0.39)] transition-all">
        + Nueva Cita
      </router-link>
    </header>

    <div v-if="esPersonal">
      
      <!-- Banner de Notificación de Solicitudes de Clave -->
      <div v-if="esAdministrador && solicitudesReset.length > 0" class="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-wrap justify-between items-center gap-4 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-amber-500 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-sm">
            🔑
          </div>
          <div>
            <h4 class="font-extrabold text-amber-900 text-sm">
              {{ solicitudesReset.length }} {{ solicitudesReset.length === 1 ? 'paciente solicitó' : 'pacientes solicitaron' }} restablecer contraseña
            </h4>
            <p class="text-xs text-amber-700 font-medium">Revisa el menú de Pacientes para asignarles su nueva clave de acceso.</p>
          </div>
        </div>
        <router-link to="/pacientes" class="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all">
          Atender en Pacientes &rarr;
        </router-link>
      </div>
      
      <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-white border border-slate-100 rounded-xl p-8 flex flex-col items-center justify-center shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)] hover:border-blue-200 transition-all">
            <span class="text-6xl font-black text-blue-500 mb-3">{{ metricas.citasHoy }}</span>
            <span class="text-sm font-bold text-slate-600">Citas de Hoy</span>
          </div>
          <div class="bg-white border border-slate-100 rounded-xl p-8 flex flex-col items-center justify-center shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)] hover:border-blue-200 transition-all">
            <span class="text-6xl font-black text-blue-600 mb-3">{{ metricas.totalPacientes }}</span>
            <span class="text-sm font-bold text-slate-600">Pacientes Activos</span>
          </div>
          <div class="bg-white border border-slate-100 rounded-xl p-8 flex flex-col items-center justify-center shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)] hover:border-emerald-200 transition-all">
            <span class="text-6xl font-black text-emerald-500 mb-3">{{ metricas.citasPendientes }}</span>
            <span class="text-sm font-bold text-slate-600">Citas Pendientes</span>
          </div>
        </div>
      </div>

      <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-lg font-bold text-slate-800">Calendario de Citas</h2>
          <div class="flex items-center gap-2">
            <button @click="cambiarMes(-1)" class="p-2 bg-slate-50 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-bold">&larr;</button>
            <div class="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg font-bold text-sm capitalize min-w-[150px] text-center shadow-sm">
              {{ mesActualNombre }} {{ anioActual }}
            </div>
            <button @click="cambiarMes(1)" class="p-2 bg-slate-50 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-bold">&rarr;</button>
          </div>
        </div>
        
        <div class="grid grid-cols-7 gap-2">
          <div v-for="dia in ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']" :key="dia" class="text-center text-xs font-bold text-slate-400 uppercase py-2">
            {{ dia }}
          </div>
          <div v-for="blanco in diasBlancos" :key="'blanco-'+blanco" class="h-24 bg-slate-50/50 rounded-xl border border-slate-100 border-dashed"></div>
          <div v-for="dia in diasDelMes" :key="dia.fecha" @click="abrirModalDia(dia)" class="h-24 p-2 border border-slate-100 rounded-xl hover:border-blue-400 hover:shadow-md transition-all flex flex-col relative group cursor-pointer bg-white">
            <span :class="{'bg-blue-500 text-white shadow-sm': dia.esHoy, 'text-slate-700': !dia.esHoy}" class="text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full mb-1 transition-colors">
              {{ dia.numero }}
            </span>
            <div v-if="dia.citas.length > 0" class="flex flex-col gap-1 overflow-y-auto w-full no-scrollbar">
              <div v-for="(cita, index) in dia.citas.slice(0, 2)" :key="index" class="text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded truncate border border-blue-100">
                {{ formatearHora(cita.fecha_hora) }} - {{ cita.paciente_nombre }}
              </div>
              <div v-if="dia.citas.length > 2" class="text-[10px] text-slate-400 font-bold px-1 mt-0.5">
                +{{ dia.citas.length - 2 }} más
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- VISTA CLIENTE -->
    <div v-else class="max-w-4xl mx-auto space-y-6">
      
      <div v-if="miProximaCita" class="bg-gradient-to-r from-blue-600 to-blue-800 rounded-3xl p-8 text-white shadow-lg shadow-blue-500/30 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="absolute -right-10 -top-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
        <div class="z-10">
          <span class="bg-white/20 text-blue-100 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 inline-block">Tu próxima cita es en...</span>
          <h2 class="text-4xl md:text-5xl font-black mb-2 capitalize">{{ formatearFechaSinAnio(miProximaCita.fecha_hora) }}</h2>
          <p class="text-blue-100 font-medium text-lg flex items-center gap-2">
            <span>⏰ {{ formatearHora(miProximaCita.fecha_hora) }}</span>
            <span class="text-blue-300">|</span>
            <span>🦷 Dr/a. {{ miProximaCita.odontologo_nombre }}</span>
          </p>
        </div>
        <div class="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 text-center min-w-[200px] z-10">
          <p class="text-xs text-blue-200 font-bold uppercase mb-1">Motivo de consulta</p>
          <p class="text-xl font-bold text-white">{{ miProximaCita.motivo }}</p>
        </div>
      </div>

      <div v-else class="bg-emerald-50 border border-emerald-100 rounded-3xl p-8 text-center flex flex-col items-center justify-center shadow-sm">
        <span class="text-5xl mb-4">✨</span>
        <h2 class="text-xl font-bold text-emerald-800">¡Todo al día!</h2>
        <p class="text-emerald-600 font-medium mt-1">No tienes citas médicas pendientes. Recuerda agendar tu chequeo semestral.</p>
      </div>

      <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        
        <!-- 🌟 NUEVO: Encabezado con el Botón del Odontograma -->
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-lg font-bold text-slate-800">Historial y Notificaciones</h3>
          
          <button v-if="miExpediente" @click="abrirModalOdontograma" class="bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 px-4 py-2 rounded-xl font-bold text-sm transition-colors flex items-center gap-2 border border-blue-200 shadow-sm">
            <span>🦷</span> Ver mi Expediente Dental
          </button>
        </div>

        <div v-if="misOtrasCitas.length === 0" class="text-center py-6 text-slate-400 font-medium text-sm">
          Aún no tienes un historial de citas registradas.
        </div>
        <div v-else class="space-y-4">
          <div v-for="cita in misOtrasCitas" :key="cita.id_cita" class="flex gap-4 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors items-center" :class="{
            'border-l-4 border-l-blue-500': cita.estado === 'programada',
            'border-l-4 border-l-emerald-500': cita.estado === 'completada',
            'border-l-4 border-l-red-500': cita.estado === 'cancelada'
          }">
            <div class="bg-slate-100 rounded-lg p-3 text-center min-w-[70px]">
              <p class="text-xs text-slate-500 font-bold uppercase">{{ obtenerMesCorto(cita.fecha_hora) }}</p>
              <p class="text-lg font-black text-slate-800">{{ obtenerDiaNumero(cita.fecha_hora) }}</p>
            </div>
            <div class="flex-1">
              <h4 class="font-bold text-slate-800">{{ cita.motivo }}</h4>
              <p class="text-xs text-slate-500 font-medium mt-0.5">Dr. {{ cita.odontologo_nombre || 'Asignado' }} - {{ formatearHora(cita.fecha_hora) }}</p>
            </div>
            <div>
              <span :class="{
                'bg-blue-100 text-blue-700': cita.estado === 'programada',
                'bg-emerald-100 text-emerald-700': cita.estado === 'completada',
                'bg-red-100 text-red-700': cita.estado === 'cancelada'
              }" class="px-3 py-1 rounded-full text-xs font-bold capitalize">
                {{ cita.estado }}
              </span>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- MODAL ADMINISTRADOR (DÍA) -->
    <div v-if="mostrarModal && esPersonal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[80vh]">
        <div class="bg-blue-600 px-6 py-4 flex justify-between items-center shrink-0">
          <div>
            <h3 class="text-white font-bold text-lg capitalize">{{ formatearFechaCompleta(diaSeleccionado.fecha) }}</h3>
          </div>
          <button @click="cerrarModalDia" class="text-blue-200 hover:text-white transition-colors text-2xl font-bold">&times;</button>
        </div>
        <div class="p-6 overflow-y-auto bg-slate-50 flex-1">
          <div v-if="diaSeleccionado.citas.length === 0" class="text-center py-8 text-slate-400 font-medium text-sm">
            Día libre.
          </div>
          <div v-else class="space-y-3">
            <div v-for="cita in diaSeleccionado.citas" :key="cita.id_cita" class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-1 border-l-4 border-l-blue-500">
              <span class="font-black text-blue-600 text-sm">{{ formatearHora(cita.fecha_hora) }}</span>
              <p class="font-bold text-slate-800 text-base mt-1">{{ cita.paciente_nombre }} {{ cita.paciente_apellido }}</p>
              <p class="text-xs text-slate-500 font-medium">Motivo: {{ cita.motivo }}</p>
            </div>
          </div>
        </div>
        <div class="p-4 bg-white border-t border-slate-100 shrink-0">
          <button @click="cerrarModalDia" class="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl transition-colors">Cerrar</button>
        </div>
      </div>
    </div>

    <!-- 🌟 NUEVO: MODAL DEL ODONTOGRAMA PARA EL CLIENTE -->
    <div v-if="mostrarModalOdontograma" class="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
        <div class="bg-slate-800 px-6 py-4 flex justify-between items-center shrink-0 shadow-md z-20">
          <div>
            <h3 class="text-white font-bold text-lg flex items-center gap-2">
              <span>🦷</span> Mi Expediente Dental
            </h3>
            <p class="text-slate-300 text-xs mt-1">Visor de Historial Clínico</p>
          </div>
          <button @click="cerrarModalOdontograma" class="text-slate-400 hover:text-white transition-colors text-3xl font-bold">&times;</button>
        </div>
        <div class="flex-1 overflow-y-auto p-6 bg-slate-50">
          <!-- Aquí mandamos el true en soloLectura -->
          <OdontogramaInteractivo v-if="miExpediente" :paciente="miExpediente" :soloLectura="true" />
        </div>
        <div class="p-4 bg-white border-t border-slate-200 flex justify-end shrink-0 z-20">
           <button @click="cerrarModalOdontograma" class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-2.5 rounded-xl font-bold transition-colors">Cerrar Expediente</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../services/api';

// 🌟 NUEVO: Importamos el componente
import OdontogramaInteractivo from '../components/OdontogramaInteractivo.vue';

// 1. Control de Sesión
const usuarioGuardado = JSON.parse(localStorage.getItem('usuario') || '{}');
const rolActual = ref(usuarioGuardado.rol || 'cliente'); 
const esAdministrador = computed(() => rolActual.value === 'administrador');
const esPersonal = computed(() => rolActual.value === 'administrador' || rolActual.value === 'odontologo');

// Datos del Backend
const pacientes = ref([]);
const citas = ref([]);

// 🌟 NUEVO: Estado del Modal del Odontograma
const mostrarModalOdontograma = ref(false);
const abrirModalOdontograma = () => mostrarModalOdontograma.value = true;
const cerrarModalOdontograma = () => mostrarModalOdontograma.value = false;

const solicitudesReset = ref([]);

const cargarDatosBase = async () => {
  try {
    const [resPacientes, resCitas, resReset] = await Promise.all([
      api.get('/pacientes').catch(() => ({ data: [] })),
      api.get('/citas').catch(() => ({ data: [] })),
      api.get('/usuarios/solicitudes-reset').catch(() => ({ data: [] }))
    ]);
    pacientes.value = resPacientes.data;
    citas.value = resCitas.data;
    solicitudesReset.value = resReset.data || [];
  } catch (error) {
    console.error('Error al cargar datos:', error);
  }
};

onMounted(() => {
  cargarDatosBase();
});

// =========================================================
// LÓGICA VISTA: PACIENTE (CLIENTE) - VERSIÓN BLINDADA
// =========================================================

// 🌟 NUEVO: Extraemos el expediente como variable global para poder pasarlo al Odontograma
const miExpediente = computed(() => {
  return pacientes.value.find(p => 
    Number(p.id_usuario) === Number(usuarioGuardado.id_usuario) || 
    p.email === usuarioGuardado.email
  );
});

const misCitasTotales = computed(() => {
  if (!miExpediente.value) return [];

  // Filtramos con múltiples opciones de seguridad
  return citas.value
    .filter(cita => {
      // Opción A: Si el backend envía el ID, verificamos que coincida
      if (cita.id_paciente && Number(cita.id_paciente) === Number(miExpediente.value.id_paciente)) return true;
      if (cita.paciente_id && Number(cita.paciente_id) === Number(miExpediente.value.id_paciente)) return true;
      
      // Opción B (EL SALVAVIDAS): Si no hay ID, cruzamos la información por su nombre exacto
      const nombreCoincide = cita.paciente_nombre === miExpediente.value.nombre;
      const apellidoCoincide = cita.paciente_apellido === miExpediente.value.apellido;
      if (nombreCoincide && apellidoCoincide) return true;

      return false;
    })
    .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora));
});

const miProximaCita = computed(() => {
  const hoy = new Date();
  return misCitasTotales.value.find(cita => {
    if (!cita.fecha_hora) return false;
    const fechaCita = new Date(cita.fecha_hora);
    const estadoCita = (cita.estado || '').toLowerCase();
    return fechaCita >= hoy && estadoCita === 'programada';
  });
});

const misOtrasCitas = computed(() => {
  if (!miProximaCita.value) return misCitasTotales.value;
  return misCitasTotales.value.filter(cita => cita.id_cita !== miProximaCita.value.id_cita);
});

// =========================================================
// LÓGICA VISTA: ADMINISTRADOR - CALENDARIO REACTIVO
// =========================================================
const metricas = computed(() => {
  const ahora = new Date(); // La fecha y hora exacta de este momento
  
  // Ajuste para calcular las citas exclusivas de HOY
  const hoyAjustado = new Date(ahora);
  hoyAjustado.setMinutes(hoyAjustado.getMinutes() - hoyAjustado.getTimezoneOffset());
  const fechaHoyStr = hoyAjustado.toISOString().split('T')[0];

  const citasHoy = citas.value.filter(cita => cita.fecha_hora && cita.fecha_hora.startsWith(fechaHoyStr)).length;
  
  // NUEVA LÓGICA: Solo suma si está programada Y si la fecha es de este momento hacia el futuro
  const citasPendientes = citas.value.filter(cita => {
    if (!cita.fecha_hora) return false;
    const fechaCita = new Date(cita.fecha_hora);
    
    return cita.estado === 'programada' && fechaCita >= ahora;
  }).length;

  return { totalPacientes: pacientes.value.length, citasHoy, citasPendientes };
});

const fechaCalendario = ref(new Date());

const anioActual = computed(() => fechaCalendario.value.getFullYear());
const mesActual = computed(() => fechaCalendario.value.getMonth());
const mesActualNombre = computed(() => fechaCalendario.value.toLocaleString('es-EC', { month: 'long' }));

// Función para avanzar o retroceder meses
const cambiarMes = (incremento) => {
  const nuevaFecha = new Date(fechaCalendario.value);
  nuevaFecha.setMonth(nuevaFecha.getMonth() + incremento);
  fechaCalendario.value = nuevaFecha;
};

const primerDiaDelMes = computed(() => new Date(anioActual.value, mesActual.value, 1).getDay());
const diasBlancos = computed(() => Array.from({ length: primerDiaDelMes.value }, (_, i) => i));
const totalDiasMes = computed(() => new Date(anioActual.value, mesActual.value + 1, 0).getDate());

const diasDelMes = computed(() => {
  const dias = [];
  const hoy = new Date();
  
  for (let i = 1; i <= totalDiasMes.value; i++) {
    const mesStr = String(mesActual.value + 1).padStart(2, '0');
    const diaStr = String(i).padStart(2, '0');
    const fechaAComparar = `${anioActual.value}-${mesStr}-${diaStr}`;
    
    const esHoy = (i === hoy.getDate() && mesActual.value === hoy.getMonth() && anioActual.value === hoy.getFullYear());
    
    const citasDelDia = citas.value
      .filter(cita => cita.fecha_hora && cita.fecha_hora.startsWith(fechaAComparar))
      .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora));

    dias.push({ numero: i, fecha: fechaAComparar, esHoy, citas: citasDelDia });
  }
  return dias;
});

const mostrarModal = ref(false);
const diaSeleccionado = ref(null);
const abrirModalDia = (dia) => { diaSeleccionado.value = dia; mostrarModal.value = true; };
const cerrarModalDia = () => { mostrarModal.value = false; diaSeleccionado.value = null; };

// =========================================================
// FUNCIONES DE TEXTO (FECHAS Y HORAS)
// =========================================================
const formatearHora = (cadena) => {
  if (!cadena) return '';
  const f = new Date(cadena);
  return isNaN(f.getTime()) ? '' : f.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: true });
};
const formatearFechaCompleta = (cadena) => {
  const p = cadena.split('-');
  return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });
};
const formatearFechaSinAnio = (cadena) => {
  const f = new Date(cadena);
  return isNaN(f.getTime()) ? '' : f.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });
};
const obtenerMesCorto = (cadena) => {
  const f = new Date(cadena);
  return isNaN(f.getTime()) ? '' : f.toLocaleDateString('es-EC', { month: 'short' });
};
const obtenerDiaNumero = (cadena) => {
  const f = new Date(cadena);
  return isNaN(f.getTime()) ? '' : f.getDate();
};
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>