<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mockCourseService } from '../../services/mockCourseService';
import BaseModal from '../../components/common/BaseModal.vue';
import { Trash2 } from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const courseId = route.params.id;
const form = ref({
    title: '',
    description: '',
    status: 'Draft',
    category: ''
});
const loading = ref(true);
const saving = ref(false);

// Delete Modal
const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);

const categories = ref([]);

onMounted(async () => {
   const [course, cats] = await Promise.all([
       mockCourseService.getCourse(courseId),
       mockCourseService.getCategories()
   ]);
   
   if(course) {
       form.value = {
           title: course.title,
           description: course.description,
           status: course.status || 'Draft',
           category: course.category || ''
       };
   }
   categories.value = cats;
   loading.value = false;
});

const save = async () => {
    saving.value = true;
    await mockCourseService.updateCourse(courseId, form.value);
    saving.value = false;
    alert('Course settings saved successfully.');
};

const openDeleteModal = () => {
    isDeleteModalOpen.value = true;
};

const handleDelete = async () => {
    isDeleting.value = true;
    const success = await mockCourseService.deleteCourse(courseId);
    isDeleting.value = false;
    isDeleteModalOpen.value = false;
    if (success) {
        router.push({ name: 'Dashboard' }); // Redirect to dashboard or course list
    }
};
</script>

<template>
  <div v-if="!loading" class="p-6 w-full">
      <div class="space-y-6">
          
          <div class="flex flex-col gap-6">
              <!-- Title -->
              <div>
                  <label class="block text-sm font-medium text-gray-700">Course Title</label>
                  <input v-model="form.title" type="text" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border">
              </div>

              <!-- Status -->
              <div>
                  <label class="block text-sm font-medium text-gray-700">Status</label>
                  <select v-model="form.status" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border">
                      <option value="Draft">Draft</option>
                      <option value="Published">Published</option>
                  </select>
              </div>

               <!-- Category -->
              <div>
                  <label class="block text-sm font-medium text-gray-700">Category</label>
                   <select v-model="form.category" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border">
                      <option value="" disabled>Select a category</option>
                      <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
                  </select>
              </div>

              <!-- Description (Markdown) -->
               <div>
                  <label class="block text-sm font-medium text-gray-700">Description</label>
                  <textarea v-model="form.description" rows="10" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border font-mono resize-y"></textarea>
              </div>
          </div>

          <!-- Action -->
          <div class="pt-6 flex justify-between items-center border-t border-gray-100">
              <button @click="openDeleteModal" type="button" class="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-2 px-3 py-2 hover:bg-red-50 rounded-md transition-colors">
                  <Trash2 class="w-4 h-4" /> Delete Course
              </button>
              
              <button @click="save" :disabled="saving" class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50">
                  {{ saving ? 'Saving...' : 'Save Changes' }}
              </button>
          </div>

      </div>

      <!-- Delete Confirmation Modal -->
      <BaseModal 
        :isOpen="isDeleteModalOpen" 
        title="Delete Course" 
        confirmText="Delete Course"
        cancelText="Cancel"
        type="danger"
        :isLoading="isDeleting"
        @close="isDeleteModalOpen = false"
        @confirm="handleDelete"
    >
        <div class="space-y-3">
             <p class="text-sm text-gray-500">
                Are you sure you want to delete this course?
            </p>
            <div class="bg-red-50 border border-red-200 rounded-md p-4">
                 <div class="flex">
                    <div class="flex-shrink-0">
                         <Trash2 class="h-5 w-5 text-red-400" aria-hidden="true" />
                    </div>
                    <div class="ml-3">
                        <h3 class="text-sm font-medium text-red-800">Warning</h3>
                        <div class="mt-2 text-sm text-red-700">
                            <p>This action cannot be undone. This will permanently delete the course <strong class="font-bold">{{ form.title }}</strong> and all associated modules, chapters, and contributor access.</p>
                        </div>
                    </div>
                 </div>
            </div>
        </div>
    </BaseModal>

  </div>
  <div v-else class="p-6 text-gray-500">
      Loading settings...
  </div>
</template>
