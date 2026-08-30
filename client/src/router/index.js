import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Pacientes from '../views/Pacientes.vue'
import Agenda from '../views/Agenda.vue'
import Login from '../views/Login.vue'
import Bienvenida from '../views/Bienvenida.vue';
import Personal from '../views/Personal.vue';

const routes = [
  {
    path: '/',
    redirect: '/bienvenida'
  },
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
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiereAutenticacion: true }
  },
  {
    path: '/pacientes',
    name: 'Pacientes',
    component: Pacientes,
    meta: { requiereAutenticacion: true }
  },
  {
    path: '/agenda',
    name: 'Agenda',
    component: Agenda,
    meta: { requiereAutenticacion: true }
  },
  {
    path: '/personal',
    name: 'Personal',
    component: Personal,
    meta: { requiereAutenticacion: true }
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

  // Escenario A: La ruta es privada y no hay token -> Redirigir a Login
  if (to.meta.requiereAutenticacion && !tieneToken) {
    return next('/login');
  } 

  // Escenario B: Si es cliente e intenta acceder a rutas prohibidas -> Redirigir a Dashboard
  if ((to.path === '/agenda' || to.path === '/pacientes') && rolUsuario === 'cliente') {
    console.warn("⚠️ Intento de acceso no autorizado. Bloqueado.");
    return next('/dashboard');
  } 

  // Escenario B2: Si no es administrador e intenta acceder a personal -> Redirigir a Dashboard
  if (to.path === '/personal' && rolUsuario !== 'administrador') {
    console.warn("⚠️ Intento de acceso no autorizado a Personal. Bloqueado.");
    return next('/dashboard');
  }

  // Escenario C: Navegación permitida (Bienvenida, Login, o rutas autorizadas)
  next();
});

export default router