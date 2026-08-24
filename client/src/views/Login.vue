<template>
  <div class="absolute inset-0 z-50 bg-slate-50 flex items-center justify-center p-4">
    
    <div class="bg-white rounded-3xl shadow-2xl w-full max-w-4xl flex overflow-hidden min-h-[500px] border border-slate-100">
      
      <div class="w-1/2 bg-gradient-to-br from-blue-600 to-slate-900 p-12 text-white flex flex-col justify-between hidden md:flex relative overflow-hidden">
        <div class="absolute -top-24 -left-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div class="absolute bottom-0 right-0 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"></div>
        
        <div class="relative z-10">
          <div class="flex items-center gap-2 mb-2">
            <span class="text-3xl">🦷</span>
            <h2 class="text-3xl font-black tracking-tight">OdontoPremium</h2>
          </div>
          <p class="text-blue-200 font-medium text-sm tracking-wide uppercase">Sistema de Gestión Clínica</p>
        </div>
        
        <div class="relative z-10">
          <p class="text-lg font-medium text-white/90 leading-relaxed mb-4">
            "Tecnología avanzada para optimizar el tiempo y la atención de tus pacientes."
          </p>
          <div class="flex items-center gap-3">
            <div class="w-8 h-1 bg-blue-400 rounded-full"></div>
            <span class="text-sm font-bold text-blue-300">Acceso Restringido</span>
          </div>
        </div>
      </div>

      <div class="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-white">
        <div class="mb-8">
          <h3 class="text-2xl font-extrabold text-slate-800">Iniciar Sesión</h3>
          <p class="text-slate-500 text-sm mt-1 font-medium">Ingresa tus credenciales de administrador u odontólogo.</p>
        </div>

        <form @submit.prevent="procesarLogin" class="space-y-5">
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Correo Electrónico</label>
            <input 
              v-model="formulario.email" 
              type="email" 
              required 
              class="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-slate-50 focus:bg-white text-sm font-medium text-slate-700" 
              placeholder="doctor@clinica.com"
            >
          </div>
          
          <div>
            <div class="flex justify-between items-center mb-1.5">
              <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider">Contraseña</label>
              <button 
                type="button" 
                @click="abrirModalOlvidoPassword" 
                class="text-xs text-blue-600 hover:text-blue-800 font-semibold hover:underline transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
            <div class="relative">
              <input 
                v-model="formulario.password" 
                :type="mostrarPassword ? 'text' : 'password'" 
                required 
                class="w-full px-4 py-3 pr-11 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-slate-50 focus:bg-white text-sm font-medium text-slate-700" 
                placeholder="••••••••"
              >
              <button 
                type="button" 
                @click="mostrarPassword = !mostrarPassword" 
                class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 text-sm select-none"
                title="Ver/Ocultar contraseña"
              >
                {{ mostrarPassword ? '👁️' : '🙈' }}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] mt-6"
          >
            Ingresar al Sistema
          </button>
        </form>
        
        <p class="text-center text-xs text-slate-400 mt-6">
          V 1.0 - Modo de desarrollo
        </p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api'; 
import Swal from 'sweetalert2';

const router = useRouter();
const mostrarPassword = ref(false);

const formulario = ref({
  email: '',
  password: ''
});

const procesarLogin = async () => {
  try {
    // AHORA SÍ: Conectamos con el Backend
    const respuesta = await api.post('/usuarios/login', formulario.value);
    
    // Guardamos el token de seguridad
    localStorage.setItem('token', respuesta.data.token);
    localStorage.setItem('usuario', JSON.stringify(respuesta.data.usuario));

    // Mensaje de éxito REAL con el nombre del doctor
    Swal.fire({
      title: '¡Bienvenido!',
      text: `Hola de nuevo, ${respuesta.data.usuario.nombre}`,
      icon: 'success',
      confirmButtonColor: '#3b82f6',
      timer: 2000,
      showConfirmButton: false
    }).then(() => {
      router.push('/dashboard');
    });

  } catch (error) {
    console.error('Error de login:', error);
    const mensajeError = error.response?.data?.mensaje || 'Error al conectar con el servidor';
    
    // Si la contraseña o correo están mal, saldrá este error
    Swal.fire({
      title: 'Acceso Denegado',
      text: mensajeError,
      icon: 'error',
      confirmButtonColor: '#ef4444'
    });
  }
};

const abrirModalOlvidoPassword = async () => {
  const { value: email } = await Swal.fire({
    title: '¿Olvidaste tu Contraseña?',
    text: 'Ingresa tu correo electrónico registrado para solicitar al administrador el restablecimiento de tu clave.',
    input: 'email',
    inputPlaceholder: 'ejemplo@correo.com',
    showCancelButton: true,
    confirmButtonText: 'Enviar Solicitud',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#2563eb',
    cancelButtonColor: '#94a3b8',
    inputValidator: (value) => {
      if (!value) {
        return 'Debes ingresar tu correo electrónico registrado';
      }
    }
  });

  if (email) {
    try {
      const respuesta = await api.post('/usuarios/solicitar-reset-password', { email });
      Swal.fire({
        title: '¡Solicitud Registrada!',
        text: respuesta.data.mensaje,
        icon: 'success',
        confirmButtonColor: '#2563eb'
      });
    } catch (error) {
      const mensajeError = error.response?.data?.mensaje || 'No se pudo procesar la solicitud.';
      Swal.fire({
        title: 'Atención',
        text: mensajeError,
        icon: 'warning',
        confirmButtonColor: '#ef4444'
      });
    }
  }
};
</script>