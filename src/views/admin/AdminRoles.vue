<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Roles</h2>
      <!-- <button class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">Create Role</button> -->
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-600 p-4 rounded-lg">
      {{ error }}
    </div>

    <div v-else class="bg-white shadow overflow-hidden sm:rounded-md">
      <ul role="list" class="divide-y divide-gray-200">
        <li v-for="role in roles" :key="role.id">
          <router-link :to="`/admin/roles/${role.id}`" class="block hover:bg-gray-50 transition">
            <div class="px-4 py-4 sm:px-6 flex items-center justify-between">
              <div class="flex items-center">
                <div class="bg-indigo-100 p-2 rounded-full mr-4">
                  <span class="text-indigo-600 text-xl">🛡️</span>
                </div>
                <div>
                  <p class="text-sm font-medium text-indigo-600 truncate">{{ role.name }}</p>
                  <p class="mt-1 text-xs text-gray-500">
                    {{ role.description || 'No description' }}
                  </p>
                </div>
              </div>
              <div class="flex items-center">
                <span class="text-gray-400">
                  <svg
                    class="h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </span>
              </div>
            </div>
          </router-link>
        </li>
      </ul>
      <div v-if="roles.length === 0" class="p-8 text-center text-gray-500">No roles found.</div>
    </div>
  </div>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import api from '../../api/axios'

  const roles = ref([])
  const loading = ref(true)
  const error = ref(null)

  const fetchRoles = async () => {
    try {
      loading.value = true
      const response = await api.get('/roles')
      // Adapt details based on actual API response structure
      roles.value = response.data.data || response.data
    } catch (err) {
      console.error('Failed to fetch roles', err)
      error.value = 'Failed to load roles. Please try again.'
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    fetchRoles()
  })
</script>
