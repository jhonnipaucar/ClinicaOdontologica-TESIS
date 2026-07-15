<template>
  <div class="min-h-screen bg-slate-50 flex flex-col font-sans relative overflow-hidden">
    
    <!-- Círculos decorativos de fondo -->
    <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/20 rounded-full blur-[100px]"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-400/20 rounded-full blur-[100px]"></div>

    <!-- Barra de Navegación Superior -->
    <nav class="w-full px-8 py-6 flex justify-between items-center z-10">
      <div class="flex items-center gap-2">
        <span class="text-3xl drop-shadow-md">🦷</span>
        <span class="text-xl font-black tracking-tight text-slate-800">OdontoPremium</span>
      </div>
    </nav>

    <!-- Contenido Principal -->
    <main class="flex-1 flex flex-col items-center justify-center text-center px-4 z-10">
      
      <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold uppercase tracking-wider mb-8 animate-fade-in">
        <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
        Plataforma de Gestión Clínica
      </div>

      <h1 class="text-5xl md:text-7xl font-black text-slate-900 tracking-tight mb-6 max-w-4xl animate-fade-in-up">
        Sonrisas perfectas, <br>
        <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500">
          gestión inteligente.
        </span>
      </h1>
      
      <p class="text-lg text-slate-500 mb-10 max-w-2xl font-medium animate-fade-in-up animation-delay-100">
        El ecosistema digital definitivo para modernizar el control de citas, historiales clínicos y atención a pacientes en tu consultorio odontológico.
      </p>

      <div class="flex flex-col sm:flex-row gap-4 animate-fade-in-up animation-delay-200">
        <router-link to="/login" class="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/30 transition-all text-lg flex items-center justify-center gap-2">
          Comenzar Ahora <span>&rarr;</span>
        </router-link>
      </div>

    </main>

    <!-- Pie de página -->
    <footer class="py-6 text-center text-slate-400 text-xs font-medium z-10">
      &copy; {{ new Date().getFullYear() }} OdontoPremium. Todos los derechos reservados.
    </footer>

  </div>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.8s ease-out forwards; }
.animate-fade-in-up { animation: fadeInUp 0.8s ease-out forwards; opacity: 0; transform: translateY(20px); }
.animation-delay-100 { animation-delay: 0.1s; }
.animation-delay-200 { animation-delay: 0.2s; }

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>