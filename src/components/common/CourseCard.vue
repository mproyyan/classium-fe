<script setup>
import { computed } from 'vue';
import { BookOpen, Users, FileText, Layers, Edit, Eye } from 'lucide-vue-next';

const props = defineProps({
  course: {
    type: Object,
    required: true
  },
  mode: {
    type: String,
    default: 'browse', // 'browse', 'owned', 'contributed', 'learning'
    validator: (value) => ['browse', 'owned', 'contributed', 'learning'].includes(value)
  }
});

const isBrowse = computed(() => props.mode === 'browse');
const isOwned = computed(() => props.mode === 'owned');
const isContributed = computed(() => props.mode === 'contributed');
const isLearning = computed(() => props.mode === 'learning');

</script>

<template>
  <div class="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full">
    <!-- Thumbnail -->
    <div class="relative h-48 overflow-hidden bg-gray-100">
      <img 
        :src="course.thumbnail || 'https://placehold.co/600x400?text=Course'" 
        :alt="course.title"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <!-- Badges -->
      <div class="absolute top-3 right-3 flex gap-2">
        <span v-if="course.category" class="px-2.5 py-1 text-xs font-semibold rounded-full bg-white/90 backdrop-blur-sm text-indigo-600 shadow-sm border border-gray-100">
          {{ course.category }}
        </span>
        <span v-if="!isBrowse && course.role" class="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-900/90 backdrop-blur-sm text-white shadow-sm">
          {{ course.role }}
        </span>
      </div>
    </div>

    <!-- Content -->
    <div class="p-5 flex-1 flex flex-col">
      <div class="mb-4">
        <h3 class="font-bold text-lg text-gray-900 mb-2 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors">
          {{ course.title }}
        </h3>
        <p class="text-sm text-gray-500 line-clamp-2">
          {{ course.description }}
        </p>
      </div>

      <!-- Meta Info / Stats -->
      <div class="mt-auto space-y-4">
        
        <!-- Browse Mode Info -->
        <div v-if="isBrowse" class="flex items-center text-xs text-gray-500 gap-4">
          <div class="flex items-center gap-1">
             <Layers class="w-4 h-4" />
             <span>{{ course.modulesCount || 0 }} Modules</span>
          </div>
          <div class="flex items-center gap-1">
             <FileText class="w-4 h-4" />
             <span>{{ course.chaptersCount || 0 }} Chapters</span>
          </div>
        </div>
        <div v-if="isBrowse" class="text-xs text-gray-400">
          By <span class="font-medium text-gray-600">{{ course.creator?.name || 'Unknown' }}</span>
        </div>

        <!-- Learning Mode Progress -->
        <div v-if="isLearning" class="space-y-2">
          <div class="flex justify-between text-xs text-gray-500">
            <span>Progress</span>
            <span class="font-medium text-gray-900">{{ course.progress || 0 }}%</span>
          </div>
          <div class="w-full bg-gray-100 rounded-full h-1.5">
            <div 
              class="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
              :style="{ width: `${course.progress || 0}%` }"
            ></div>
          </div>
        </div>

        <!-- Owned / Contributed Stats -->
        <div v-if="isOwned || isContributed" class="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-50">
           <div class="flex items-center gap-3">
             <div class="flex items-center gap-1" title="Modules">
                <Layers class="w-3.5 h-3.5" />
                <span>{{ course.modulesCount || 0 }}</span>
             </div>
             <div class="flex items-center gap-1" title="Chapters">
                <FileText class="w-3.5 h-3.5" />
                <span>{{ course.chaptersCount || 0 }}</span>
             </div>
             <div v-if="isOwned" class="flex items-center gap-1" title="Contributors">
                <Users class="w-3.5 h-3.5" />
                <span>{{ course.contributorsCount || 0 }}</span>
             </div>
           </div>
           
           <div v-if="isContributed" class="text-xs text-gray-400 italic">
             Last edit: {{ course.lastContribution || 'Recently' }}
           </div>
        </div>

        <!-- Actions -->
        <div class="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
            <!-- Browse Actions -->
            <template v-if="isBrowse">
               <button 
                @click="$router.push(`/courses/${course.id}`)"
                class="flex-1 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                 View Course
               </button>
               <button v-if="!course.isJoined" 
                 @click="$router.push(`/courses/${course.id}`)"
                 class="flex-1 px-3 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm">
                 Join
               </button>
            </template>

            <!-- Owned Actions -->
            <template v-else-if="isOwned">
               <button 
                  @click="$router.push(`/courses/${course.id}`)"
                  class="px-3 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600 flex items-center gap-1 transition-colors">
                  <Eye class="w-4 h-4" /> Preview
               </button>
               <button 
                  @click="$router.push(`/courses/${course.id}/manage`)"
                  class="ml-auto px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 rounded-lg flex items-center gap-2 transition-colors">
                  <Edit class="w-4 h-4" /> Manage
               </button>
            </template>

            <!-- Contributed Actions -->
            <template v-else-if="isContributed">
               <button class="flex-1 px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-100">
                  Continue Editing
               </button>
            </template>

            <!-- Learning Actions -->
            <template v-else-if="isLearning">
               <button 
                 @click="$router.push(`/courses/${course.id}`)"
                 class="w-full px-3 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2">
                 Continue Learning <BookOpen class="w-4 h-4" />
               </button>
            </template>
        </div>

      </div>
    </div>
  </div>
</template>
