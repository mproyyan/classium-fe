<script setup></script>

<template>
  <section class="py-24 bg-slate-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <!-- Problem -->
        <div class="space-y-8">
          <div class="inline-flex items-center space-x-2 bg-rose-50 rounded-full px-3 py-1">
            <span class="w-2 h-2 rounded-full bg-rose-500"></span>
            <span class="text-xs font-semibold text-rose-600 uppercase tracking-wide"
              >The Challenge</span
            >
          </div>
          <h2 class="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
            Learning content is often
            <span class="text-rose-500 text-decoration-line-through">scattered</span> and
            <span class="text-rose-500">unstructured</span>.
          </h2>
          <p class="text-lg text-slate-600 leading-relaxed">
            In today's fast-paced world, courses become outdated quickly, and collaboration between
            learners and creators is limited. This leads to fragmented knowledge and surface-level
            understanding.
          </p>
        </div>

        <!-- Solution -->
        <div
          class="relative bg-white p-8 md:p-12 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100"
        >
          <div
            class="absolute -top-6 -right-6 w-24 h-24 bg-indigo-50 rounded-full blur-2xl opacity-50"
          ></div>

          <div class="relative z-10 space-y-8">
            <div class="inline-flex items-center space-x-2 bg-indigo-50 rounded-full px-3 py-1">
              <span class="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span class="text-xs font-semibold text-indigo-600 uppercase tracking-wide"
                >The Classium Way</span
              >
            </div>
            <h3 class="text-2xl font-bold text-slate-900">Structured paths, deep collaboration.</h3>

            <ul class="space-y-4">
              <li class="flex items-start">
                <div
                  class="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-1 mr-4"
                >
                  <svg
                    class="w-4 h-4 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M5 13l4 4L19 7"
                    ></path>
                  </svg>
                </div>
                <span class="text-slate-600 font-medium"
                  >Structured learning (Course → Module → Chapter)</span
                >
              </li>
              <li class="flex items-start">
                <div
                  class="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-1 mr-4"
                >
                  <svg
                    class="w-4 h-4 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M5 13l4 4L19 7"
                    ></path>
                  </svg>
                </div>
                <span class="text-slate-600 font-medium">Collaborative content development</span>
              </li>
              <li class="flex items-start">
                <div
                  class="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-1 mr-4"
                >
                  <svg
                    class="w-4 h-4 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M5 13l4 4L19 7"
                    ></path>
                  </svg>
                </div>
                <span class="text-slate-600 font-medium"
                  >Chapter-level discussions for deep understanding</span
                >
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
