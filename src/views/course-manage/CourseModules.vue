<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mockCourseService } from '../../services/mockCourseService';

const route = useRoute();
const router = useRouter();
const courseId = route.params.id;
const modules = ref([]);
const loading = ref(true);

const loadModules = async () => {
    loading.value = true;
    modules.value = await mockCourseService.getModules(courseId);
    loading.value = false;
};

onMounted(loadModules);

const createModule = async () => {
    const title = prompt('Enter module title:');
    if (!title) return;
    await mockCourseService.createModule(courseId, { title, description: '' });
    loadModules();
};

const manageModule = (moduleId) => {
    router.push({ name: 'ModuleManage', params: { id: courseId, moduleId } });
};

const moveModule = async (index, direction) => {
    const newModules = [...modules.value];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newModules.length) return;

    // Swap
    [newModules[index], newModules[targetIndex]] = [newModules[targetIndex], newModules[index]];
    modules.value = newModules; // Optimistic update
    
    await mockCourseService.updateModulesOrder(courseId, newModules);
};
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-semibold text-gray-800">Modules</h2>
        <button @click="createModule" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
            + Add Module
        </button>
    </div>

    <div v-if="loading" class="text-gray-500">Loading modules...</div>

    <div v-else-if="modules.length === 0" class="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
        <p class="text-gray-500">No modules yet. Create your first module to get started.</p>
    </div>

    <div v-else class="space-y-4">
        <div v-for="(module, index) in modules" :key="module.id" class="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center gap-4">
                <div class="flex flex-col gap-1">
                    <button @click="moveModule(index, -1)" :disabled="index === 0" class="text-gray-400 hover:text-gray-600 disabled:opacity-30">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" /></svg>
                    </button>
                    <button @click="moveModule(index, 1)" :disabled="index === modules.length - 1" class="text-gray-400 hover:text-gray-600 disabled:opacity-30">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
                    </button>
                </div>
                <div>
                     <h3 class="text-lg font-medium text-gray-900">{{ module.title }}</h3>
                     <p class="text-sm text-gray-500">{{ module.chapters ? module.chapters.length : 0 }} chapters</p>
                </div>
            </div>
            <div class="flex items-center gap-3">
                 <button @click="manageModule(module.id)" class="text-indigo-600 hover:text-indigo-900 font-medium text-sm">Manage Chapters</button>
                 <button class="text-gray-400 hover:text-gray-600">
                     <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                 </button>
                 <button class="text-gray-400 hover:text-red-600">
                     <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                 </button>
            </div>
        </div>
    </div>
  </div>
</template>
