<script setup>
  const steps = [
    {
      title: 'Create or Join',
      description: 'Start a course or collaborate on existing ones.',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>`,
    },
    {
      title: 'Organize',
      description: 'Structure content into modules and chapters.',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>`,
    },
    {
      title: 'Collaborate',
      description: 'Contribute, review, and discuss at chapter level.',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"></path></svg>`,
    },
    {
      title: 'Learn',
      description: 'Courses evolve as knowledge grows.',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>`,
    },
  ]
</script>

<template>
  <section class="py-24 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16">
        <h2 class="text-3xl font-bold text-slate-900 tracking-tight">How Classium Works</h2>
        <p class="mt-4 text-lg text-slate-600">Simple steps to structured knowledge.</p>
      </div>

      <div class="relative">
        <!-- Connecting Line (Desktop) -->
        <div class="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-slate-100 z-0"></div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
          <div v-for="(step, index) in steps" :key="index" class="group text-center">
            <div
              class="w-24 h-24 mx-auto bg-white border-4 border-slate-50 rounded-full flex items-center justify-center mb-6 group-hover:border-indigo-50 transition-colors duration-300"
            >
              <div
                class="w-14 h-14 bg-slate-50 text-slate-900 group-hover:bg-indigo-600 group-hover:text-white rounded-full flex items-center justify-center transition-all duration-300 shadow-sm"
                v-html="step.icon"
              ></div>
            </div>

            <h3 class="text-lg font-bold text-slate-900 mb-2">{{ step.title }}</h3>
            <p class="text-sm text-slate-500 leading-relaxed px-4">{{ step.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
