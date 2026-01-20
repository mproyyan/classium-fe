<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { mockCourseService } from '../../services/mockCourseService';

const route = useRoute();
const courseId = route.params.id;
const form = ref({
    title: '',
    shortDescription: '',
    description: '',
    visibility: 'Public'
});
const loading = ref(true);
const saving = ref(false);

onMounted(async () => {
   const course = await mockCourseService.getCourse(courseId);
   if(course) {
       form.value = {
           title: course.title,
           shortDescription: course.shortDescription,
           description: course.description,
           visibility: course.visibility || 'Public'
       };
   }
   loading.value = false;
});

const save = async () => {
    saving.value = true;
    await mockCourseService.updateCourse(courseId, form.value);
    saving.value = false;
    // In a real app, use a toast store
    alert('Course settings saved successfully.');
};
</script>

<template>
  <div v-if="!loading" class="p-6 max-w-4xl">
      <div class="space-y-6">
          
          <!-- Title -->
          <div>
              <label class="block text-sm font-medium text-gray-700">Course Title</label>
              <input v-model="form.title" type="text" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border">
          </div>

          <!-- Short Description -->
          <div>
              <label class="block text-sm font-medium text-gray-700">Short Description</label>
              <p class="text-xs text-gray-500 mb-1">Appears in course cards and previews.</p>
              <input v-model="form.shortDescription" type="text" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border">
          </div>

          <!-- Description (Markdown) -->
           <div>
              <label class="block text-sm font-medium text-gray-700">Full Description</label>
              <p class="text-xs text-gray-500 mb-1">Supports Markdown.</p>
              <textarea v-model="form.description" rows="10" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border font-mono resize-y"></textarea>
          </div>

          <!-- Visibility -->
          <div>
              <label class="block text-sm font-medium text-gray-700">Visibility</label>
              <select v-model="form.visibility" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border">
                  <option value="Public">Public (Visible to everyone)</option>
                  <option value="Private">Private (Invite only)</option>
              </select>
          </div>

          <!-- Action -->
          <div class="pt-4 flex justify-end">
              <button @click="save" :disabled="saving" class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50">
                  {{ saving ? 'Saving...' : 'Save Changes' }}
              </button>
          </div>

      </div>
  </div>
  <div v-else class="p-6 text-gray-500">
      Loading settings...
  </div>
</template>
