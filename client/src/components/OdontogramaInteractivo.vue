<template>
  <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative">
    
    <!-- Animación de Carga -->
    <div v-if="cargando" class="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
      <div class="text-blue-600 font-bold animate-pulse flex items-center gap-2">
        <span class="text-2xl">⚙️</span> Cargando expediente dental...
      </div>
    </div>

    <!-- Encabezado con Botón de Guardar -->
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-extrabold text-slate-800">
        Odontograma de {{ paciente?.nombre || 'Paciente' }}
      </h2>
      <div class="flex gap-3 items-center">
        <!-- 🌟 NUEVO: Etiqueta dinámica según el modo -->
        <div :class="soloLectura ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-blue-50 text-blue-600 border-blue-100'" class="px-3 py-1 font-bold text-xs rounded-full border">
          {{ soloLectura ? 'Modo Solo Lectura' : 'Modo Clínico Activo' }}
        </div>
        
        <!-- 🌟 NUEVO: El botón de guardar solo aparece si NO estamos en soloLectura -->
        <button v-if="!soloLectura" @click="guardarOdontograma" class="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2 rounded-xl font-bold text-sm shadow-md transition-all flex items-center gap-2">
          💾 Guardar Cambios
        </button>
      </div>
    </div>

    <!-- Panel de Herramientas (Solo visible para Odontólogos) -->
    <div v-if="!soloLectura" class="flex flex-wrap gap-4 mb-8 p-4 bg-slate-50 rounded-xl border border-slate-100 shadow-inner">
      <div class="text-sm font-bold text-slate-500 w-full mb-2">Herramienta Activa:</div>
      
      <button @click="herramientaActual = 'sano'" :class="herramientaActual === 'sano' ? 'ring-2 ring-blue-500 bg-white' : 'bg-white hover:bg-slate-100'" class="px-4 py-2 rounded-lg border border-slate-200 font-medium text-sm flex items-center gap-2 transition-all">
        <span class="w-3 h-3 rounded-full bg-white border border-slate-400"></span> Sano
      </button>
      
      <button @click="herramientaActual = 'caries'" :class="herramientaActual === 'caries' ? 'ring-2 ring-red-500 bg-red-50' : 'bg-white hover:bg-red-50'" class="px-4 py-2 rounded-lg border border-slate-200 font-medium text-sm flex items-center gap-2 transition-all">
        <span class="w-3 h-3 rounded-full bg-red-500"></span> Caries
      </button>
      
      <button @click="herramientaActual = 'calza'" :class="herramientaActual === 'calza' ? 'ring-2 ring-blue-600 bg-blue-50' : 'bg-white hover:bg-blue-50'" class="px-4 py-2 rounded-lg border border-slate-200 font-medium text-sm flex items-center gap-2 transition-all">
        <span class="w-3 h-3 rounded-full bg-blue-600"></span> Calza / Obturación
      </button>

      <button @click="herramientaActual = 'extraccion'" :class="herramientaActual === 'extraccion' ? 'ring-2 ring-slate-800 bg-slate-200' : 'bg-white hover:bg-slate-100'" class="px-4 py-2 rounded-lg border border-slate-200 font-medium text-sm flex items-center gap-2 transition-all">
        <span class="w-3 h-3 text-slate-800 font-bold text-xs flex items-center justify-center">✖</span> Extracción
      </button>
    </div>

    <!-- 🌟 NUEVO: Mensaje de leyenda para el paciente -->
    <div v-if="soloLectura" class="flex justify-center gap-6 mb-8 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs font-bold text-slate-500">
      <div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-red-500"></span> Caries</div>
      <div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-blue-600"></span> Calza / Resina</div>
      <div class="flex items-center gap-2"><span class="w-3 h-3 text-slate-800 flex items-center justify-center font-black">✖</span> Extracción</div>
    </div>

    <!-- EL LIENZO ANATÓMICO -->
    <div class="flex justify-center bg-slate-50 p-6 rounded-2xl border border-slate-200">
      <svg viewBox="0 0 600 700" class="w-full max-w-2xl h-auto drop-shadow-md bg-white rounded-3xl p-4">
        <line x1="300" y1="10" x2="300" y2="690" stroke="#cbd5e1" stroke-width="2" />
        <line x1="10" y1="350" x2="590" y2="350" stroke="#cbd5e1" stroke-width="2" />
        <path d="M 120 330 C 120 120, 480 120, 480 330 Z" fill="#fbcfe8" opacity="0.6" />
        <text x="300" y="220" text-anchor="middle" font-weight="900" fill="#f43f5e" font-size="28" opacity="0.3" class="tracking-widest uppercase">Paladar</text>
        <path d="M 170 370 C 170 580, 430 580, 430 370 C 350 420, 250 420, 170 370 Z" fill="#cbd5e1" opacity="0.5" />
        <text x="300" y="480" text-anchor="middle" font-weight="900" fill="#64748b" font-size="28" opacity="0.4" class="tracking-widest uppercase">Lengua</text>

        <g v-for="diente in coordenadasAnatomicas" :key="diente.id">
          <!-- 🌟 NUEVO: Quitamos la clase 'cursor-pointer' si es solo lectura -->
          <g :transform="`translate(${diente.x}, ${diente.y}) rotate(${diente.r}, 20, 20)`" :class="soloLectura ? '' : 'cursor-pointer transition-opacity hover:opacity-80'">
            <polygon points="0,0 40,0 30,10 10,10" :fill="obtenerColor(diente.id, 'vestibular')" stroke="#94a3b8" stroke-width="2" @click="aplicarDiagnostico(diente.id, 'vestibular')" />
            <polygon points="0,0 10,10 10,30 0,40" :fill="obtenerColor(diente.id, 'mesial')" stroke="#94a3b8" stroke-width="2" @click="aplicarDiagnostico(diente.id, 'mesial')" />
            <polygon points="40,0 40,40 30,30 30,10" :fill="obtenerColor(diente.id, 'distal')" stroke="#94a3b8" stroke-width="2" @click="aplicarDiagnostico(diente.id, 'distal')" />
            <polygon points="10,30 30,30 40,40 0,40" :fill="obtenerColor(diente.id, 'lingual')" stroke="#94a3b8" stroke-width="2" @click="aplicarDiagnostico(diente.id, 'lingual')" />
            <rect x="10" y="10" width="20" height="20" :fill="obtenerColor(diente.id, 'oclusal')" stroke="#94a3b8" stroke-width="2" @click="aplicarDiagnostico(diente.id, 'oclusal')" />
            
            <line v-if="mapaDental[diente.id].estado_general === 'extraccion'" x1="-5" y1="-5" x2="45" y2="45" stroke="#0f172a" stroke-width="6" pointer-events="none" class="pointer-events-none" />
            <line v-if="mapaDental[diente.id].estado_general === 'extraccion'" x1="45" y1="-5" x2="-5" y2="45" stroke="#0f172a" stroke-width="6" pointer-events="none" class="pointer-events-none" />
          </g>
          <text :x="diente.tx" :y="diente.ty" text-anchor="middle" class="text-sm font-black" fill="#475569">
            {{ diente.id }}
          </text>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api'; 
import Swal from 'sweetalert2';    

const props = defineProps({
  paciente: Object,
  // 🌟 NUEVA PROPIEDAD: Indica si el odontograma es solo para ver
  soloLectura: {
    type: Boolean,
    default: false
  }
});

const herramientaActual = ref('caries');
const cargando = ref(true); 

const coordenadasAnatomicas = [
  { id: 18, x: 55,  y: 300, r: -85, tx: 35,  ty: 320 }, { id: 17, x: 60,  y: 250, r: -75, tx: 40,  ty: 270 },
  { id: 16, x: 75,  y: 200, r: -65, tx: 50,  ty: 215 }, { id: 15, x: 100, y: 150, r: -50, tx: 75,  ty: 160 },
  { id: 14, x: 135, y: 110, r: -40, tx: 115, ty: 110 }, { id: 13, x: 175, y: 75,  r: -30, tx: 160, ty: 65 },
  { id: 12, x: 215, y: 55,  r: -15, tx: 210, ty: 40 }, { id: 11, x: 255, y: 45,  r: -5,  tx: 265, ty: 30 },
  { id: 21, x: 305, y: 45,  r: 5,   tx: 335, ty: 30 }, { id: 22, x: 345, y: 55,  r: 15,  tx: 390, ty: 40 },
  { id: 23, x: 385, y: 75,  r: 30,  tx: 440, ty: 65 }, { id: 24, x: 425, y: 110, r: 40,  tx: 485, ty: 110 },
  { id: 25, x: 460, y: 150, r: 50,  tx: 525, ty: 160 }, { id: 26, x: 485, y: 200, r: 65,  tx: 550, ty: 215 },
  { id: 27, x: 500, y: 250, r: 75,  tx: 560, ty: 270 }, { id: 28, x: 505, y: 300, r: 85,  tx: 565, ty: 320 },
  { id: 48, x: 55,  y: 380, r: -95,  tx: 35,  ty: 405 }, { id: 47, x: 60,  y: 430, r: -105, tx: 40,  ty: 450 },
  { id: 46, x: 75,  y: 480, r: -115, tx: 50,  ty: 505 }, { id: 45, x: 100, y: 530, r: -130, tx: 75,  ty: 565 },
  { id: 44, x: 135, y: 570, r: -140, tx: 115, ty: 610 }, { id: 43, x: 175, y: 605, r: -150, tx: 160, ty: 655 },
  { id: 42, x: 215, y: 625, r: -165, tx: 210, ty: 680 }, { id: 41, x: 255, y: 635, r: -175, tx: 265, ty: 690 },
  { id: 31, x: 305, y: 635, r: 175,  tx: 335, ty: 690 }, { id: 32, x: 345, y: 625, r: 165,  tx: 390, ty: 680 },
  { id: 33, x: 385, y: 605, r: 150,  tx: 440, ty: 655 }, { id: 34, x: 425, y: 570, r: 140,  tx: 485, ty: 610 },
  { id: 35, x: 460, y: 530, r: 130,  tx: 525, ty: 565 }, { id: 36, x: 485, y: 480, r: 115,  tx: 550, ty: 505 },
  { id: 37, x: 500, y: 430, r: 105,  tx: 560, ty: 450 }, { id: 38, x: 505, y: 380, r: 95,   tx: 565, ty: 405 }
];

const generarEstadoInicial = () => {
  const estado = {};
  coordenadasAnatomicas.forEach(diente => {
    estado[diente.id] = {
      estado_general: 'sano',
      caras: { vestibular: 'sano', lingual: 'sano', mesial: 'sano', distal: 'sano', oclusal: 'sano' }
    };
  });
  return estado;
};

const mapaDental = ref(generarEstadoInicial());

onMounted(async () => {
  cargando.value = true;
  try {
    const respuesta = await api.get(`/odontogramas/${props.paciente.id_paciente}`);
    
    if (respuesta.data && respuesta.data.datos_dentales) {
      mapaDental.value = typeof respuesta.data.datos_dentales === 'string' 
                         ? JSON.parse(respuesta.data.datos_dentales) 
                         : respuesta.data.datos_dentales;
    }
  } catch (error) {
    console.log("El paciente es nuevo, se mostrará el odontograma limpio.");
  } finally {
    cargando.value = false;
  }
});

const guardarOdontograma = async () => {
  // 🌟 NUEVO: Bloqueo de seguridad adicional por si alguien manipula el HTML
  if (props.soloLectura) return; 

  try {
    await api.post(`/odontogramas/${props.paciente.id_paciente}`, {
      datos_dentales: mapaDental.value
    });
    
    Swal.fire({
      title: '¡Odontograma Guardado!',
      text: 'El expediente dental se actualizó en la base de datos.',
      icon: 'success',
      confirmButtonColor: '#10b981'
    });
  } catch (error) {
    Swal.fire('Error del Servidor', 'No se pudieron guardar los cambios.', 'error');
    console.error(error);
  }
};

const aplicarDiagnostico = (id, cara) => {
  // Si es solo lectura (vista del paciente), no hacemos nada
  if (props.soloLectura) return;

  if (herramientaActual.value === 'extraccion') {
    const estadoActual = mapaDental.value[id].estado_general;
    
    // Cambiamos el estado (de extraído a sano, o de sano a extraído)
    mapaDental.value[id].estado_general = estadoActual === 'extraccion' ? 'sano' : 'extraccion';
    
    // 🌟 REGLA 1 (Limpieza Automática): Si lo acabamos de extraer, limpiamos todas sus caras
    if (mapaDental.value[id].estado_general === 'extraccion') {
      mapaDental.value[id].caras = { 
        vestibular: 'sano', lingual: 'sano', mesial: 'sano', distal: 'sano', oclusal: 'sano' 
      };
    }
    
  } else if (herramientaActual.value === 'sano') {
    // 🌟 REGLA 2: Si usamos la herramienta 'Sano', desmarcamos la extracción o limpiamos la cara del diente
    if (mapaDental.value[id].estado_general === 'extraccion') {
      mapaDental.value[id].estado_general = 'sano';
    }
    mapaDental.value[id].caras[cara] = 'sano';

  } else {
    // 🌟 REGLA 3 (Bloqueo Inteligente): Si la herramienta es Caries o Calza y el diente está extraído, mostramos aviso
    if (mapaDental.value[id].estado_general === 'extraccion') {
      Swal.fire({
        title: 'Diente Extraído',
        text: 'No puedes agregar diagnósticos a un diente ausente.',
        icon: 'warning',
        toast: true,
        position: 'bottom-end',
        showConfirmButton: false,
        timer: 3000
      });
      return;
    }

    // Lógica normal para pintar caras si el diente NO está extraído
    const estadoCaraActual = mapaDental.value[id].caras[cara];
    if (estadoCaraActual === herramientaActual.value) {
      mapaDental.value[id].caras[cara] = 'sano'; // Despintar si hago clic con la misma herramienta
    } else {
      mapaDental.value[id].caras[cara] = herramientaActual.value; // Pintar
    }
  }
};

const coloresDiagnostico = {
  sano: '#ffffff',
  caries: '#ef4444',
  calza: '#2563eb'
};

const obtenerColor = (id, cara) => {
  if (!mapaDental.value[id]) return '#ffffff'; 
  const estadoCara = mapaDental.value[id].caras[cara];
  return coloresDiagnostico[estadoCara] || '#ffffff';
};
</script>