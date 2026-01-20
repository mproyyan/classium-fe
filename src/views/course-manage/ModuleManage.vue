<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mockCourseService } from '../../services/mockCourseService';

const route = useRoute();
const router = useRouter();
const courseId = route.params.id;
const moduleId = route.params.moduleId;
const module = ref(null);
const loading = ref(true);

const loadModule = async () => {
    loading.value = true;
    module.value = await mockCourseService.getModule(courseId, moduleId);
    loading.value = false;
};

onMounted(loadModule);

const createChapter = async () => {
    const title = prompt('Enter chapter title:');
    if (!title) return;
    await mockCourseService.createChapter(courseId, moduleId, { title });
    loadModule();
};

const editChapter = (chapterId) => {
    router.push({ name: 'ChapterEdit', params: { id: courseId, moduleId, chapterId } });
};

const goBack = () => {
    router.push({ name: 'CourseModules', params: { id: courseId } });
};
</script>

<template>
  <div v-if="loading" class="p-6 text-gray-500">Loading module...</div>
  <div v-else class="p-6">
      
      <!-- Breadcrumb -->
      <nav class="flex mb-6 text-sm text-gray-500">
          <button @click="goBack" class="hover:text-gray-900">Modules</button>
          <span class="mx-2">/</span>
          <span class="text-gray-900 font-medium">{{ module.title }}</span>
      </nav>

      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
          <div>
              <h1 class="text-2xl font-bold text-gray-900">{{ module.title }}</h1>
               <p class="text-gray-500 text-sm mt-1">Manage chapters and content for this module.</p>
          </div>
          <button @click="createChapter" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
              + Add Chapter
          </button>
      </div>

      <!-- Chapters List -->
      <div v-if="!module.chapters || module.chapters.length === 0" class="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
           <p class="text-gray-500">This module has no chapters yet.</p>
           <button @click="createChapter" class="mt-2 text-indigo-600 hover:text-indigo-800 font-medium">Create First Chapter</button>
      </div>
      
      <div v-else class="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <ul class="divide-y divide-gray-200">
              <li v-for="chapter in module.chapters" :key="chapter.id" class="p-4 hover:bg-gray-50 flex items-center justify-between">
                  <div class="flex items-center gap-3">
                      <div class="cursor-move text-gray-300">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                      </div>
                      <div>
                          <p class="text-sm font-medium text-gray-900">{{ chapter.title }}</p>
                          <span :class="chapter.status === 'Published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1">
                              {{ chapter.status }}
                          </span>
                      </div>
                  </div>
                  <div class="flex items-center gap-3">
                      <button @click="editChapter(chapter.id)" class="text-indigo-600 hover:text-indigo-900 text-sm font-medium">Edit Content</button>
                      <button class="text-gray-400 hover:text-gray-600">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                  </div>
              </li>
          </ul>
      </div>

  </div>
</template>
