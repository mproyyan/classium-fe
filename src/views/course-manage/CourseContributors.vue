<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { mockCourseService } from '../../services/mockCourseService';
import { Trash2, UserPlus, Info } from 'lucide-vue-next';
import UserSearchInput from '../../components/common/UserSearchInput.vue';

const route = useRoute();
const courseId = route.params.id;
const contributors = ref([]);
const loading = ref(true);
const roles = ref([]);

const selectedUser = ref(null);
const selectedRoles = ref([]);
const isInviting = ref(false);

const loadData = async () => {
    loading.value = true;
    const [contribs, rolesData] = await Promise.all([
        mockCourseService.getContributors(courseId),
        mockCourseService.getRoles()
    ]);
    contributors.value = contribs;
    roles.value = rolesData;
    loading.value = false;
};

onMounted(loadData);

const handleUserSelect = (user) => {
    selectedUser.value = user;
    // Reset roles or set default
    if (selectedRoles.value.length === 0) {
        selectedRoles.value = ['Contributor']; 
    }
};

const inviteContributor = async () => {
    if (!selectedUser.value || selectedRoles.value.length === 0) return;
    
    isInviting.value = true;
    await mockCourseService.addContributor(courseId, selectedUser.value, selectedRoles.value);
    
    // Reset form
    selectedUser.value = null;
    selectedRoles.value = [];
    isInviting.value = false;
    
    // Refresh list
    contributors.value = await mockCourseService.getContributors(courseId);
};

const removeContributor = async (id) => {
    if (confirm('Are you sure you want to remove this contributor?')) {
        await mockCourseService.removeContributor(courseId, id);
        contributors.value = await mockCourseService.getContributors(courseId);
    }
};
</script>

<template>
  <div class="p-6">
      <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-800">Contributors</h2>
          <p class="text-gray-500 text-sm mt-1">Manage who can edit and contribute to this course.</p>
      </div>

      <!-- Invite Panel -->
      <div class="bg-white border border-gray-200 rounded-lg p-6 mb-8 shadow-sm">
          <h3 class="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
              <UserPlus class="w-4 h-4" />
              Invite New Contributor
          </h3>
          
          <div class="space-y-4">
              <!-- Step 1: Search User -->
              <div>
                  <label class="block text-xs font-medium text-gray-700 mb-1">1. Search User</label>
                  <UserSearchInput @select="handleUserSelect" />
                  <div v-if="selectedUser" class="mt-3 flex items-center gap-3 bg-indigo-50 px-3 py-2 rounded-md border border-indigo-100">
                      <img :src="selectedUser.avatar" class="w-8 h-8 rounded-full" />
                      <div>
                          <p class="text-sm font-medium text-indigo-900">{{ selectedUser.name }}</p>
                          <p class="text-xs text-indigo-700">{{ selectedUser.email }}</p>
                      </div>
                      <button @click="selectedUser = null" class="ml-auto text-xs text-indigo-600 hover:text-indigo-800">Change</button>
                  </div>
              </div>

              <!-- Step 2: Select Roles -->
              <div v-if="selectedUser">
                  <label class="block text-xs font-medium text-gray-700 mb-2">2. Assign Roles</label>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label v-for="role in roles" :key="role.id" class="relative flex items-start p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors" :class="selectedRoles.includes(role.name) ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'">
                          <div class="flex items-center h-5">
                              <input 
                                  v-model="selectedRoles" 
                                  :value="role.name" 
                                  type="checkbox" 
                                  class="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                              >
                          </div>
                          <div class="ml-3 text-sm">
                              <span class="font-medium text-gray-900 block">{{ role.name }}</span>
                              <span class="text-gray-500 text-xs">{{ role.description }}</span>
                          </div>
                      </label>
                  </div>
              </div>

              <!-- Action -->
              <div class="pt-2">
                   <button 
                      @click="inviteContributor" 
                      :disabled="!selectedUser || selectedRoles.length === 0 || isInviting" 
                      class="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                      {{ isInviting ? 'Adding...' : 'Add Contributor' }}
                   </button>
              </div>
          </div>
      </div>

      <!-- Contributors List -->
      <div v-if="loading" class="text-gray-500 text-center py-8">Loading contributors...</div>
      
      <div v-else-if="contributors.length === 0" class="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <p class="text-gray-500">No contributors yet.</p>
      </div>

      <div v-else class="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <ul class="divide-y divide-gray-200">
              <li v-for="contributor in contributors" :key="contributor.id" class="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-gray-50 transition-colors gap-4">
                  <div class="flex items-center gap-4">
                      <img :src="contributor.avatar" alt="" class="w-10 h-10 rounded-full bg-gray-200 object-cover border border-gray-200">
                      <div>
                          <p class="text-sm font-medium text-gray-900">{{ contributor.name }}</p>
                          <p class="text-xs text-gray-500">{{ contributor.email }}</p>
                      </div>
                  </div>
                  <div class="flex items-center gap-4">
                      <div class="flex flex-wrap gap-2 justify-end">
                          <span 
                              v-for="role in (Array.isArray(contributor.roles) ? contributor.roles : [contributor.role])" 
                              :key="role" 
                              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200"
                          >
                              {{ role }}
                          </span>
                      </div>
                      <div class="pl-2 border-l border-gray-200">
                          <button @click="removeContributor(contributor.id)" class="text-gray-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors" title="Remove">
                              <Trash2 class="w-4 h-4" />
                          </button>
                      </div>
                  </div>
              </li>
          </ul>
      </div>

  </div>
</template>
