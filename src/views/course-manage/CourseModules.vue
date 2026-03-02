<script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { courseService } from '../../services/courseService'
  import { useAuthStore } from '../../stores/auth'
  import BaseModal from '../../components/common/BaseModal.vue'
  import { Pencil, Trash2, Settings } from 'lucide-vue-next'
  import { Policy } from '../../policies'

  const route = useRoute()
  const router = useRouter()
  const courseId = route.params.id
  const modules = ref([])
  const loading = ref(true)

  const userPermissions = ref([])
  const courseRoles = ref([])

  const authStore = useAuthStore()

  const policyContext = computed(() => ({
    isRealmAdmin: authStore.isAdmin,
    courseRoles: courseRoles.value,
  }))

  const canCreate = computed(() => Policy.Module.canCreate(userPermissions.value, policyContext.value))
  const canUpdate = computed(() => Policy.Module.canUpdate(userPermissions.value, policyContext.value))
  const canDelete = computed(() => Policy.Module.canDelete(userPermissions.value, policyContext.value))
  const canReorder = computed(() => Policy.Module.canReorder(userPermissions.value, policyContext.value))

  // Modal States
  const isCreateModalOpen = ref(false)
  const isEditModalOpen = ref(false)
  const isDeleteModalOpen = ref(false)
  const modalLoading = ref(false)

  const hasOrderChanged = ref(false)

  // Forms
  const createForm = ref({ title: '', description: '' })
  const editForm = ref({ id: null, title: '', description: '', status: 'draft' })
  const moduleToDelete = ref(null)

  const loadModules = async () => {
    loading.value = true
    const response = await courseService.getModules(courseId)
    modules.value = response.data || []
    
    if (response.meta) {
      if (response.meta.permissions) userPermissions.value = response.meta.permissions
      if (response.meta.course_roles) courseRoles.value = response.meta.course_roles
    }

    hasOrderChanged.value = false
    loading.value = false
  }

  onMounted(loadModules)

  // Create Module
  const openCreateModal = () => {
    createForm.value = { title: '', description: '' }
    isCreateModalOpen.value = true
  }

  const handleCreate = async () => {
    modalLoading.value = true
    await courseService.createModule(courseId, createForm.value)
    await loadModules()
    modalLoading.value = false
    isCreateModalOpen.value = false
  }

  // Edit Module
  const openEditModal = (module) => {
    editForm.value = { ...module }
    isEditModalOpen.value = true
  }

  const handleUpdate = async () => {
    modalLoading.value = true
    await courseService.updateModule(courseId, editForm.value.id, editForm.value)
    await loadModules()
    modalLoading.value = false
    isEditModalOpen.value = false
  }

  // Delete Module
  const openDeleteModal = (module) => {
    moduleToDelete.value = module
    isDeleteModalOpen.value = true
  }

  const handleDelete = async () => {
    if (!moduleToDelete.value) return
    modalLoading.value = true
    await courseService.deleteModule(courseId, moduleToDelete.value.id)
    await loadModules()
    modalLoading.value = false
    isDeleteModalOpen.value = false
    moduleToDelete.value = null
  }

  // Reorder
  const moveModule = (index, direction) => {
    const newModules = [...modules.value]
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= newModules.length) return // Swap
    ;[newModules[index], newModules[targetIndex]] = [newModules[targetIndex], newModules[index]]
    modules.value = newModules
    hasOrderChanged.value = true
  }

  const saveOrder = async () => {
    loading.value = true
    const orderIds = modules.value.map((m) => m.id)
    await courseService.reorderModules(courseId, orderIds)
    await loadModules()
  }

  const manageModule = (moduleId) => {
    router.push({ name: 'ModuleManage', params: { id: courseId, moduleId } })
  }
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <div>
        <h2 class="text-xl font-semibold text-gray-800">Modules</h2>
        <p class="text-gray-500 text-sm mt-1">Organize your course content into modules.</p>
      </div>
      <div class="flex gap-2">
        <button
          v-if="hasOrderChanged"
          @click="saveOrder"
          class="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm"
        >
          Save Order
        </button>
        <button
          v-if="canCreate"
          @click="openCreateModal"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm"
        >
          + Add Module
        </button>
      </div>
    </div>

    <!-- Modals -->

    <!-- Create Modal -->
    <BaseModal
      :isOpen="isCreateModalOpen"
      title="Create New Module"
      confirmText="Create Module"
      :isLoading="modalLoading"
      @close="isCreateModalOpen = false"
      @confirm="handleCreate"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Module Title</label>
          <input
            v-model="createForm.title"
            type="text"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border px-3 py-2"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            v-model="createForm.description"
            rows="3"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border px-3 py-2"
          ></textarea>
        </div>
      </div>
    </BaseModal>

    <!-- Edit Modal -->
    <BaseModal
      :isOpen="isEditModalOpen"
      title="Edit Module"
      confirmText="Save Changes"
      :isLoading="modalLoading"
      @close="isEditModalOpen = false"
      @confirm="handleUpdate"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Module Title</label>
          <input
            v-model="editForm.title"
            type="text"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border px-3 py-2"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            v-model="editForm.description"
            rows="3"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border px-3 py-2"
          ></textarea>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Status</label>
          <select
            v-model="editForm.status"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border px-3 py-2"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>
    </BaseModal>

    <!-- Delete Modal -->
    <BaseModal
      :isOpen="isDeleteModalOpen"
      title="Delete Module"
      confirmText="Delete"
      cancelText="Cancel"
      type="danger"
      :isLoading="modalLoading"
      @close="isDeleteModalOpen = false"
      @confirm="handleDelete"
    >
      <p class="text-sm text-gray-500">
        Are you sure you want to delete module <strong>{{ moduleToDelete?.title }}</strong
        >? This action cannot be undone and will delete all chapters within it.
      </p>
    </BaseModal>

    <div v-if="loading" class="text-gray-500">Loading modules...</div>
    <div
      v-else-if="modules.length === 0"
      class="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300"
    >
      <p class="text-gray-500">No modules yet.</p>
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="(module, index) in modules"
        :key="module.id"
        class="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow gap-4"
      >
        <div class="flex items-start gap-4">
          <div v-if="canReorder" class="flex flex-col gap-1 pt-1">
            <button
              @click="moveModule(index, -1)"
              :disabled="index === 0"
              class="text-gray-400 hover:text-gray-600 disabled:opacity-30"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M5 15l7-7 7 7"
                />
              </svg>
            </button>
            <button
              @click="moveModule(index, 1)"
              :disabled="index === modules.length - 1"
              class="text-gray-400 hover:text-gray-600 disabled:opacity-30"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-medium text-gray-900">{{ module.title }}</h3>
              <span
                :class="
                  module.status === 'published'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                "
                class="px-2 py-0.5 rounded text-xs font-medium capitalize"
              >
                {{ module.status || 'draft' }}
              </span>
            </div>
            <p v-if="module.description" class="text-sm text-gray-500 mt-1 line-clamp-1">
              {{ module.description }}
            </p>
            <p class="text-xs text-gray-400 mt-1">{{ module.chapters_count }} chapters</p>
          </div>
        </div>
        <div class="flex items-center gap-3 self-end sm:self-center">
          <button
            @click="manageModule(module.id)"
            class="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1"
          >
            <Settings class="w-4 h-4" /> Manage Content
          </button>
          <div v-if="canUpdate || canDelete" class="h-5 w-px bg-gray-300 mx-1"></div>
          <button
            v-if="canUpdate"
            @click="openEditModal(module)"
            class="text-gray-400 hover:text-indigo-600 transition-colors p-1"
            title="Edit Properties"
          >
            <Pencil class="w-4 h-4" />
          </button>
          <button
            v-if="canDelete"
            @click="openDeleteModal(module)"
            class="text-gray-400 hover:text-red-600 transition-colors p-1"
            title="Delete"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
