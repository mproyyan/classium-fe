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
        <span v-if="course.category.name !== ''" class="px-2.5 py-1 text-xs font-semibold rounded-full bg-white/90 backdrop-blur-sm text-indigo-600 shadow-sm border border-gray-100">
          {{ course.category.name }}
        </span>
        
      </div>
    </div>

    <!-- Content -->
    <div class="p-5 flex-1 flex flex-col">
      <div class="mb-4">
        <span v-if="course.status === 'draft'" class="inline-block text-[8px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 rounded mb-1">
            Draft
        </span>
        <h3 class="font-bold text-lg text-gray-900 mb-2 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors">
          {{ course.title }}
        </h3>
        <p class="text-sm text-gray-500 line-clamp-2">
          {{ course.description }}
        </p>
      </div>

        <!-- Stats (Visible to everyone) -->
        <div class="mt-auto space-y-4">
            <div class="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-50">
              <div class="flex items-center gap-3">
                <div class="flex items-center gap-1" title="Modules">
                  <Layers class="w-3.5 h-3.5" />
                  <span>{{ course.modules_count || 0 }}</span>
                </div>
                <div class="flex items-center gap-1" title="Chapters">
                  <FileText class="w-3.5 h-3.5" />
                  <span>{{ course.chapters_count || 0 }}</span>
                </div>
                <div class="flex items-center gap-1" title="Learners">
                  <Users class="w-3.5 h-3.5" />
                  <span>{{ course.learners_count || 0 }}</span>
                </div>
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

                <!-- Owned / Contributed Actions -->
                <template v-else-if="isOwned || isContributed">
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
