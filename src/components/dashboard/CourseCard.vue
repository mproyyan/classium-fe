<script setup>
import { BookOpen } from 'lucide-vue-next';

defineProps({
  course: {
    type: Object,
    required: true
  }
});
</script>

<template>
  <div class="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col h-full">
    <!-- Thumbnail -->
    <div class="relative h-40 overflow-hidden bg-gray-100">
      <img 
        :src="course.thumbnail" 
        :alt="course.title"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <!-- Role Badge -->
      <div class="absolute top-3 right-3">
        <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-white/90 backdrop-blur-sm text-gray-800 shadow-sm border border-gray-100">
          {{ course.role }}
        </span>
      </div>
    </div>

    <!-- Content -->
    <div class="p-5 flex-1 flex flex-col justify-between">
      <div>
        <h3 class="font-bold text-lg text-gray-900 mb-2 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors">
          {{ course.title }}
        </h3>
        <p class="text-sm text-gray-500 line-clamp-2 mb-4">
          {{ course.description }}
        </p>
      </div>

      <div>
        <!-- Progress Bar if needed, currently just showing text stats or simple bar -->
        <div v-if="course.role === 'Learner'" class="mb-4">
          <div class="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress</span>
            <span class="font-medium text-gray-900">{{ course.progress }}%</span>
          </div>
          <div class="w-full bg-gray-100 rounded-full h-1.5">
            <div 
              class="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
              :style="{ width: `${course.progress}%` }"
            ></div>
          </div>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-gray-50 mt-auto">
          <div class="flex items-center text-xs text-gray-400">
             <span class="font-medium truncate max-w-[150px]">{{ course.lastActivity }}</span>
          </div>
          <button class="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            Open
            <BookOpen class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
