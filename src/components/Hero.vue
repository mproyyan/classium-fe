<script setup></script>

<template>
  <section class="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
      <div class="mx-auto max-w-4xl">
        <h1
          class="text-5xl md:text-6xl lg:text-7xl font-bold text-slate-900 tracking-tight leading-tight mb-8"
        >
          Collaborative Learning,<br />
          <span class="text-indigo-600">Structured for Growth</span>
        </h1>
        <p class="mt-4 text-xl text-slate-600 max-w-3xl mx-auto mb-12 leading-relaxed font-normal">
          Classium is a collaborative online learning platform where courses are structured into
          modules and chapters, enabling creators and learners to build high-quality knowledge
          together.
        </p>

        <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="#"
            class="px-8 py-4 text-base font-semibold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200/50 hover:-translate-y-0.5"
          >
            Get Started
          </a>
          <a
            href="#courses"
            class="px-8 py-4 text-base font-semibold text-slate-700 bg-white border border-slate-200 rounded-full hover:bg-slate-50 transition-all hover:border-slate-300"
          >
            Explore Courses
          </a>
        </div>
      </div>
    </div>

    <!-- Decorative Background Elements -->
    <div
      class="absolute top-0 left-1/2 w-full -translate-x-1/2 h-full z-0 pointer-events-none opacity-40"
    >
      <div
        class="absolute top-[20%] left-[10%] w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-[96px] opacity-70 animate-blob"
      ></div>
      <div
        class="absolute top-[20%] right-[10%] w-96 h-96 bg-slate-100 rounded-full mix-blend-multiply filter blur-[96px] opacity-70 animate-blob animation-delay-2000"
      ></div>
    </div>
  </section>
</template>

<style>
  @keyframes blob {
    0% {
      transform: translate(0px, 0px) scale(1);
    }
    33% {
      transform: translate(30px, -50px) scale(1.1);
    }
    66% {
      transform: translate(-20px, 20px) scale(0.9);
    }
    100% {
      transform: translate(0px, 0px) scale(1);
    }
  }
  .animate-blob {
    animation: blob 7s infinite;
  }
  .animation-delay-2000 {
    animation-delay: 2s;
  }
</style>
