<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Categories</h2>
      <button
        @click="openModal('create')"
        class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center shadow-sm"
      >
        <span class="mr-2 text-xl leading-none">+</span>
        Create Category
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="bg-red-50 text-red-600 p-4 rounded-lg mb-4 flex justify-between items-center"
    >
      <span>{{ error }}</span>
      <button @click="error = null" class="text-red-800 hover:text-red-900">&times;</button>
    </div>

    <!-- Categories Table -->
    <div v-else class="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th
              scope="col"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Name
            </th>
            <th
              scope="col"
              class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="category in categories" :key="category.id" class="hover:bg-gray-50 transition">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
              {{ category.name }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button
                @click="openModal('update', category)"
                class="text-indigo-600 hover:text-indigo-900 mr-4 transition"
                title="Edit"
              >
                ✏️
              </button>
              <button
                @click="confirmDelete(category)"
                class="text-red-600 hover:text-red-900 transition"
                title="Delete"
              >
                🗑️
              </button>
            </td>
          </tr>
          <tr v-if="categories.length === 0">
            <td colspan="2" class="px-6 py-10 text-center text-gray-500">
              No categories found. Click "Create Category" to add one.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal for Create/Update -->
    <BaseModal
      :isOpen="showModal"
      :title="modalMode === 'create' ? 'Create Category' : 'Edit Category'"
      :isLoading="saving"
      confirmText="Save"
      @close="closeModal"
      @confirm="saveCategory"
    >
      <div class="space-y-4">
        <div>
          <label for="category-name" class="block text-sm font-medium text-gray-700">Name</label>
          <input
            type="text"
            id="category-name"
            v-model="formData.name"
            class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
            required
            @keyup.enter="saveCategory"
            placeholder="e.g. Technology"
          />
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import api from '../../api/axios'
  import BaseModal from '../../components/common/BaseModal.vue'

  const categories = ref([])
  const loading = ref(true)
  const error = ref(null)
  const saving = ref(false)

  const showModal = ref(false)
  const modalMode = ref('create') // 'create' or 'update'
  const formData = ref({ name: '' })
  const currentId = ref(null)

  const fetchCategories = async () => {
    try {
      loading.value = true
      const response = await api.get('/categories')
      categories.value = response.data.data || response.data
    } catch (err) {
      console.error('Failed to fetch categories', err)
      error.value = 'Failed to load categories.'
    } finally {
      loading.value = false
    }
  }

  const openModal = (mode, category = null) => {
    modalMode.value = mode
    if (mode === 'update' && category) {
      currentId.value = category.id
      formData.value = { name: category.name }
    } else {
      currentId.value = null
      formData.value = { name: '' }
    }
    showModal.value = true
  }

  const closeModal = () => {
    showModal.value = false
    error.value = null // Clear errors on close
  }

  const saveCategory = async () => {
    if (!formData.value.name.trim()) return

    try {
      saving.value = true
      if (modalMode.value === 'create') {
        await api.post('/categories', formData.value)
      } else {
        await api.patch(`/categories/${currentId.value}`, formData.value)
      }

      await fetchCategories() // Refresh list
      closeModal()
    } catch (err) {
      console.error('Failed to save category', err)
      error.value = 'Failed to save category. Please try again.'
    } finally {
      saving.value = false
    }
  }

  const confirmDelete = async (category) => {
    if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
      try {
        await api.delete(`/categories/${category.id}`)
        // Optimistic update or refresh
        categories.value = categories.value.filter((c) => c.id !== category.id)
      } catch (err) {
        console.error('Failed to delete category', err)
        // Fallback to refresh if error might be misleading or state desync
        await fetchCategories()
        alert('Failed to delete category.')
      }
    }
  }

  onMounted(() => {
    fetchCategories()
  })
</script>
