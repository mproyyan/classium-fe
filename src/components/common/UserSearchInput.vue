<script setup>
import { ref, watch } from 'vue';
import { mockCourseService } from '../../services/mockCourseService';
import { Search } from 'lucide-vue-next';

const emit = defineEmits(['select']);
const query = ref('');
const results = ref([]);
const showDropdown = ref(false);
const loading = ref(false);

let debounceTimeout;

const handleSearch = () => {
    clearTimeout(debounceTimeout);
    if (query.value.length < 2) {
        results.value = [];
        showDropdown.value = false;
        return;
    }
    
    loading.value = true;
    debounceTimeout = setTimeout(async () => {
        results.value = await mockCourseService.searchUsers(query.value);
        showDropdown.value = true;
        loading.value = false;
    }, 300);
};

const selectUser = (user) => {
    emit('select', user);
    query.value = '';
    showDropdown.value = false;
};

// Close dropdown on click outside logic could be added here
</script>

<template>
  <div class="relative w-full">
      <div class="relative">
          <Search class="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input 
              v-model="query" 
              @input="handleSearch"
              type="text" 
              placeholder="Search user by name or email..." 
              class="w-full pl-10 rounded-md border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          >
          <div v-if="loading" class="absolute right-3 top-2.5">
              <div class="animate-spin h-4 w-4 border-2 border-indigo-500 rounded-full border-t-transparent"></div>
          </div>
      </div>

      <div v-if="showDropdown && results.length > 0" class="absolute z-10 w-full mt-1 bg-white rounded-md shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
          <ul class="py-1">
              <li 
                  v-for="user in results" 
                  :key="user.id" 
                  @click="selectUser(user)"
                  class="px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-3"
              >
                  <img :src="user.avatar" class="w-8 h-8 rounded-full bg-gray-100" />
                  <div>
                      <p class="text-sm font-medium text-gray-900">{{ user.name }}</p>
                      <p class="text-xs text-gray-500">{{ user.email }}</p>
                  </div>
              </li>
          </ul>
      </div>
  </div>
</template>
