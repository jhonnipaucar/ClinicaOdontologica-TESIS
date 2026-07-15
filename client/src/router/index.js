import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Pacientes from '../views/Pacientes.vue'
import Agenda from '../views/Agenda.vue'
import Login from '../views/Login.vue'
import Bienvenida from '../views/Bienvenida.vue';

const routes = [
  {
    path: '/bienvenida',
    name: 'Bienvenida',
    component: Bienvenida
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiereAutenticacion: true } // 🔒 Candado activado
  },
  {
    path: '/pacientes',
    name: 'Pacientes',
    component: Pacientes,
    meta: { requiereAutenticacion: true } // 🔒 Candado activado
  },
  {
    path: '/agenda',
    name: 'Agenda',
    component: Agenda,
    meta: { requiereAutenticacion: true } // 🔒 Candado activado
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// --- EL GUARDIA DE SEGURIDAD (Navigation Guard) ---
router.beforeEach((to, from, next) => {
  const tieneToken = localStorage.getItem('token');
  const usuarioData = localStorage.getItem('usuario');
  let rolUsuario = '';

  // Extraemos el rol del usuario si está logueado
  if (usuarioData) {
    try {
      const usuario = JSON.parse(usuarioData);
      rolUsuario = usuario.rol;
    } catch(e) {}
  }

  // 🌟 REGLA DE ORO: Si alguien entra a la raíz de la plataforma sin estar logueado, va a la Bienvenida
  if (to.path === '/' && !tieneToken) {
    return next('/bienvenida');
  }

  // Escenario A: La ruta es privada y no hay token
  if (to.meta.requiereAutenticacion && !tieneToken) {
    next('/login');
  } 
  // Escenario B: Ya está logueado e intenta ir a pantallas públicas (Login o Bienvenida)
  else if ((to.path === '/login' || to.path === '/bienvenida') && tieneToken) {
    next('/'); // Lo regresamos al panel de control automáticamente
  } 
  // Escenario C: ¡ESCUDO! Si es cliente e intenta acceder a rutas prohibidas
  else if ((to.path === '/agenda' || to.path === '/pacientes') && rolUsuario === 'cliente') {
    console.warn("⚠️ Intento de acceso no autorizado. Bloqueado.");
    next('/'); // Lo regresamos al panel general
  } 
  // Escenario D: Todo en orden
  else {
    next();
  }
});

export default router