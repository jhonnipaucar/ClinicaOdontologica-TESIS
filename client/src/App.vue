<template>
  <div class="flex h-screen bg-gradient-to-br from-blue-50/50 to-slate-200/50 font-sans text-slate-800 text-sm relative">
    
    <!-- Aquí aplicamos la lógica inteligente para ocultarlo -->
    <aside v-if="mostrarMenu" class="w-64 bg-slate-50/80 backdrop-blur-md border-r border-slate-200 flex flex-col justify-between">
      <div>
        <div class="p-6 flex items-center gap-2">
          <span class="text-2xl text-blue-300 drop-shadow-sm">🦷</span>
          <span class="text-lg font-extrabold tracking-tight text-slate-900">OdontoPremium</span>
        </div>
        
        <nav class="px-3 space-y-1.5">
          <!-- Panel General: Visible para TODOS -->
          <router-link to="/dashboard" class="flex items-center gap-3 px-4 py-2.5 text-slate-500 hover:bg-slate-200/50 hover:text-slate-800 rounded-xl font-medium transition-all" active-class="bg-white shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] text-blue-600 font-semibold">
            <span class="text-base">✨</span> Panel General
          </router-link>
          
          <!-- Mis Pacientes: Oculto para clientes -->
          <router-link v-if="usuarioActual?.rol !== 'cliente'" to="/pacientes" class="flex items-center gap-3 px-4 py-2.5 text-slate-500 hover:bg-slate-200/50 hover:text-slate-800 rounded-xl font-medium transition-all" active-class="bg-white shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] text-blue-600 font-semibold">
            <span class="text-base">👥</span> Mis Pacientes
          </router-link>

          <!-- Agenda Virtual: Oculto para clientes -->
          <router-link v-if="usuarioActual?.rol !== 'cliente'" to="/agenda" class="flex items-center gap-3 px-4 py-2.5 text-slate-500 hover:bg-slate-200/50 hover:text-slate-800 rounded-xl font-medium transition-all" active-class="bg-white shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] text-blue-600 font-semibold">
            <span class="text-base">📅</span> Agenda Virtual
          </router-link>

          <!-- Gestionar Personal: Solo para Administradores -->
          <router-link v-if="usuarioActual?.rol === 'administrador'" to="/personal" class="flex items-center gap-3 px-4 py-2.5 text-slate-500 hover:bg-slate-200/50 hover:text-slate-800 rounded-xl font-medium transition-all" active-class="bg-white shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] text-blue-600 font-semibold">
            <span class="text-base">⚙️</span> Gestionar Personal
          </router-link>
        </nav>
      </div> 

      <div class="p-3 space-y-2 mb-2">
        <div class="flex items-center gap-2 p-2.5 bg-white rounded-xl shadow-sm border border-slate-100">
          <div class="w-9 h-9 bg-blue-500 text-white rounded-lg flex items-center justify-center font-bold shadow-md text-xs uppercase">
            {{ usuarioActual?.nombre?.charAt(0) || 'U' }}
          </div>
          <div class="overflow-hidden">
            <p class="text-xs font-bold text-slate-800 truncate">{{ usuarioActual?.nombre || 'Usuario' }} {{ usuarioActual?.apellido || '' }}</p>
            <p class="text-[10px] text-slate-400 font-medium mt-0.5 capitalize">{{ usuarioActual?.rol || 'Doctor' }}</p>
          </div>
        </div>
        
        <button @click="abrirModalPassword" class="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors font-bold text-xs border border-slate-200">
          <span>🔒</span> Cambiar Contraseña
        </button>

        <button @click="cerrarSesion" class="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors font-bold text-xs border border-red-200/40">
          <span>🛑</span> Cerrar Sesión
        </button>
      </div>
    </aside>

    <main class="flex-1 flex flex-col overflow-y-auto h-full">
  <router-view />
</main>

    <div v-if="mostrarModal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
        
        <div class="bg-blue-600 px-6 py-4 flex justify-between items-center">
          <h3 class="text-white font-bold text-lg">Cambiar Contraseña</h3>
          <button @click="mostrarModal = false" class="text-blue-200 hover:text-white transition-colors text-xl font-bold">&times;</button>
        </div>

        <form @submit.prevent="procesarCambioPassword" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Contraseña Actual</label>
            <div class="relative">
              <input v-model="formPassword.passwordActual" :type="verContrasenas ? 'text' : 'password'" required class="w-full px-3 py-2 pr-10 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm">
              <button type="button" @click="verContrasenas = !verContrasenas" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm select-none">
                {{ verContrasenas ? '👁️' : '🙈' }}
              </button>
            </div>
          </div>
          
          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Nueva Contraseña (Mín. 8 caract., letras y números)</label>
            <div class="relative">
              <input v-model="formPassword.passwordNueva" :type="verContrasenas ? 'text' : 'password'" required minlength="8" class="w-full px-3 py-2 pr-10 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm" placeholder="Ej: Clinica2026">
              <button type="button" @click="verContrasenas = !verContrasenas" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm select-none">
                {{ verContrasenas ? '👁️' : '🙈' }}
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-500 mb-1">Confirmar Nueva Contraseña</label>
            <div class="relative">
              <input v-model="formPassword.confirmarPassword" :type="verContrasenas ? 'text' : 'password'" required minlength="8" class="w-full px-3 py-2 pr-10 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm" placeholder="Repite la contraseña">
              <button type="button" @click="verContrasenas = !verContrasenas" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm select-none">
                {{ verContrasenas ? '👁️' : '🙈' }}
              </button>
            </div>
          </div>

          <div class="pt-2 flex gap-3">
            <button type="button" @click="mostrarModal = false" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-lg transition-colors">Cancelar</button>
            <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition-colors shadow-md">Guardar Cambios</button>
          </div>
        </form>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import api from './services/api'; 
import Swal from 'sweetalert2';
import { validarPasswordSegura } from './utils/validaciones';

const route = useRoute();
const router = useRouter();
const usuarioActual = ref(null);
const verContrasenas = ref(false);

// Lógica para ocultar el menú en /login y /bienvenida
const mostrarMenu = computed(() => {
  return route.path !== '/login' && route.path !== '/bienvenida' && route.path !== '/';
});

const mostrarModal = ref(false);
const formPassword = ref({
  passwordActual: '',
  passwordNueva: '',
  confirmarPassword: ''
});

const actualizarPerfil = () => {
  const usuarioGuardado = localStorage.getItem('usuario');
  if (usuarioGuardado) {
    usuarioActual.value = JSON.parse(usuarioGuardado);
  } else {
    usuarioActual.value = null;
  }
};

actualizarPerfil();

watch(() => route.path, () => {
  actualizarPerfil();
});

const abrirModalPassword = () => {
  formPassword.value = { passwordActual: '', passwordNueva: '', confirmarPassword: '' };
  mostrarModal.value = true;
};

const procesarCambioPassword = async () => {
  if (!validarPasswordSegura(formPassword.value.passwordNueva)) {
    return Swal.fire({
      title: 'Contraseña no válida',
      text: 'La nueva contraseña debe tener al menos 8 caracteres e incluir letras y números.',
      icon: 'warning',
      confirmButtonColor: '#f59e0b'
    });
  }

  if (formPassword.value.passwordNueva !== formPassword.value.confirmarPassword) {
    return Swal.fire({
      title: 'Atención',
      text: 'Las contraseñas nuevas no coinciden.',
      icon: 'warning',
      confirmButtonColor: '#f59e0b'
    });
  }

  try {
    await api.put('/usuarios/cambiar-password', {
      id_usuario: usuarioActual.value.id_usuario,
      passwordActual: formPassword.value.passwordActual,
      passwordNueva: formPassword.value.passwordNueva
    });

    mostrarModal.value = false;
    Swal.fire({
      title: '¡Clave Actualizada!',
      text: 'Tu contraseña ha sido cambiada con éxito.',
      icon: 'success',
      confirmButtonColor: '#3b82f6'
    });

  } catch (error) {
    const mensajeError = error.response?.data?.mensaje || 'Error al actualizar la contraseña';
    Swal.fire({
      title: 'Error',
      text: mensajeError,
      icon: 'error',
      confirmButtonColor: '#ef4444'
    });
  }
};

const cerrarSesion = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  actualizarPerfil();
  
  Swal.fire({
    title: 'Sesión Cerrada',
    text: 'Has salido del sistema de forma segura.',
    icon: 'info',
    confirmButtonColor: '#3b82f6',
    timer: 1500,
    showConfirmButton: false
  }).then(() => {
    router.push('/login');
  });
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