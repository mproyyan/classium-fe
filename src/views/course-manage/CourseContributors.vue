<script setup>
  import { ref, onMounted, computed, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { courseService } from '../../services/courseService'
  import { roleService } from '../../services/roleService'
  import { useAuthStore } from '../../stores/auth'
  import { Policy } from '../../policies'
  import { Trash2, UserPlus, Pencil, ChevronLeft, ChevronRight } from 'lucide-vue-next'
  import UserSearchInput from '../../components/common/UserSearchInput.vue'

  const route = useRoute()
  const courseId = route.params.id
  const contributors = ref([])
  const loading = ref(true)
  const roles = ref([])

  // Pagination state
  const page = ref(1)
  const limit = ref(20)
  const total = ref(0)
  const totalPages = computed(() => Math.ceil(total.value / limit.value))

  const selectedUser = ref(null)
  const selectedRoles = ref([])
  const isInviting = ref(false)
  const isEditing = ref(false)

  const userPermissions = ref([])
  const courseRoles = ref([])

  const authStore = useAuthStore()

  const policyContext = computed(() => ({
    isRealmAdmin: authStore.isAdmin,
    courseRoles: courseRoles.value,
  }))

  const canAssignRoles = computed(() => Policy.Membership.canAssignRoles(userPermissions.value, policyContext.value))
  const canRemoveStaff = computed(() => Policy.Membership.canRemoveStaff(userPermissions.value, policyContext.value))

  const loadData = async () => {
    loading.value = true
    try {
      const [contribsResponse, rolesData] = await Promise.all([
        courseService.getContributors(courseId, { page: page.value, limit: limit.value }),
        roleService.getRoles(),
      ])
      contributors.value = contribsResponse.data || []
      total.value = contribsResponse.meta?.total || 0

      if (contribsResponse.meta) {
        if (contribsResponse.meta.permissions) userPermissions.value = contribsResponse.meta.permissions
        if (contribsResponse.meta.course_roles) courseRoles.value = contribsResponse.meta.course_roles
      }

      console.log('Roles loaded:', rolesData)
      roles.value = Array.isArray(rolesData) ? rolesData : rolesData?.data || []
    } catch (e) {
      console.error(e)
    }
    loading.value = false
  }

  onMounted(loadData)

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages.value) {
      page.value = newPage
      loadData()
    }
  }

  const handleUserSelect = (user) => {
    selectedUser.value = user
    isEditing.value = false // Default to add mode when searching via input

    // Check if user is already a contributor
    const existingContributor = contributors.value.find((c) => c.user.id === user.id)
    if (existingContributor) {
      // If found in current page, switch to edit mode and populate roles
      isEditing.value = true
      selectedRoles.value = existingContributor.roles.map((r) => r.id)
    } else {
      // Reset roles or set default if new
      selectedRoles.value = []
      if (roles.value.length > 0) {
        // Optional: Default role logic
      }
    }
  }

  const handleEdit = (contributor) => {
    selectedUser.value = contributor.user
    selectedRoles.value = contributor.roles.map((r) => r.id)
    isEditing.value = true
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    selectedUser.value = null
    selectedRoles.value = []
    isEditing.value = false
  }

  const saveContributor = async () => {
    if (!selectedUser.value || selectedRoles.value.length === 0) return

    isInviting.value = true
    try {
      await courseService.addContributor(courseId, selectedUser.value.id, selectedRoles.value)

      // Reset form
      resetForm()

      // Refresh list
      loadData()
    } catch (e) {
      console.error(e)
    } finally {
      isInviting.value = false
    }
  }

  const removeContributor = async (id) => {
    if (confirm('Are you sure you want to remove this contributor?')) {
      try {
        await courseService.removeContributor(courseId, id)
        loadData()
      } catch (e) {
        console.error('Failed to remove contributor:', e)
        alert('Failed to remove contributor. Please try again.')
      }
    }
  }
</script>

<template>
  <div class="p-6">
    <div class="mb-8">
      <h2 class="text-xl font-semibold text-gray-800">Contributors</h2>
      <p class="text-gray-500 text-sm mt-1">Manage who can edit and contribute to this course.</p>
    </div>

    <!-- Invite/Edit Panel -->
    <div v-if="canAssignRoles" class="bg-white border border-gray-200 rounded-lg p-6 mb-8 shadow-sm">
      <h3 class="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
        <component :is="isEditing ? Pencil : UserPlus" class="w-4 h-4" />
        {{ isEditing ? 'Edit Contributor' : 'Invite New Contributor' }}
      </h3>

      <div class="space-y-4">
        <!-- Step 1: Search User or Selected User Display -->
        <div>
          <label class="block text-xs font-medium text-gray-700 mb-1">1. User</label>
          <UserSearchInput v-if="!selectedUser" @select="handleUserSelect" />
          <div
            v-else
            class="mt-3 flex items-center gap-3 bg-indigo-50 px-3 py-2 rounded-md border border-indigo-100"
          >
            <img
              :src="selectedUser.avatar || 'https://ui-avatars.com/api/?name=' + selectedUser.name"
              class="w-8 h-8 rounded-full"
            />
            <div>
              <p class="text-sm font-medium text-indigo-900">{{ selectedUser.name }}</p>
              <p class="text-xs text-indigo-700">{{ selectedUser.email }}</p>
            </div>
            <button
              @click="resetForm"
              class="ml-auto text-xs text-indigo-600 hover:text-indigo-800"
            >
              Change
            </button>
          </div>
        </div>

        <!-- Step 2: Select Roles -->
        <div v-if="selectedUser">
          <label class="block text-xs font-medium text-gray-700 mb-2">2. Assign Roles</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              v-for="role in roles"
              :key="role.id"
              class="relative flex items-start p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
              :class="
                selectedRoles.includes(role.id)
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200'
              "
            >
              <div class="flex items-center h-5">
                <input
                  v-model="selectedRoles"
                  :value="role.id"
                  type="checkbox"
                  class="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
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
            @click="saveContributor"
            :disabled="!selectedUser || selectedRoles.length === 0 || isInviting"
            class="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isInviting ? 'Saving...' : isEditing ? 'Update Contributor' : 'Add Contributor' }}
          </button>
          <button
            v-if="isEditing"
            @click="resetForm"
            class="ml-3 text-gray-600 hover:text-gray-800 text-sm font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>

    <!-- Contributors List -->
    <div v-if="loading" class="text-gray-500 text-center py-8">Loading contributors...</div>

    <div
      v-else-if="contributors.length === 0"
      class="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300"
    >
      <p class="text-gray-500">No contributors yet.</p>
    </div>

    <div
      v-else
      class="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm flex flex-col"
    >
      <ul class="divide-y divide-gray-200">
        <li
          v-for="contributor in contributors"
          :key="contributor.user.id"
          class="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-gray-50 transition-colors gap-4"
        >
          <div class="flex items-center gap-4">
            <img
              :src="
                contributor.user.avatar ||
                'https://ui-avatars.com/api/?name=' + contributor.user.name
              "
              alt=""
              class="w-10 h-10 rounded-full bg-gray-200 object-cover border border-gray-200"
            />
            <div>
              <p class="text-sm font-medium text-gray-900">{{ contributor.user.name }}</p>
              <p class="text-xs text-gray-500">{{ contributor.user.email }}</p>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="flex flex-wrap gap-2 justify-end">
              <span
                v-for="role in contributor.roles"
                :key="role.id"
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200"
              >
                {{ role.name }}
              </span>
            </div>
            <div v-if="canAssignRoles || canRemoveStaff" class="pl-2 border-l border-gray-200 flex gap-2">
              <button
                v-if="canAssignRoles"
                @click="handleEdit(contributor)"
                class="text-gray-400 hover:text-indigo-600 p-2 rounded-full hover:bg-indigo-50 transition-colors"
                title="Edit"
              >
                <Pencil class="w-4 h-4" />
              </button>
              <button
                v-if="canRemoveStaff"
                @click="removeContributor(contributor.user.id)"
                class="text-gray-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors"
                title="Remove"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </li>
      </ul>

      <!-- Pagination Controls -->
      <div
        v-if="totalPages > 1"
        class="p-4 border-t border-gray-200 flex items-center justify-between bg-gray-50"
      >
        <div class="text-sm text-gray-500">
          Showing {{ (page - 1) * limit + 1 }} to {{ Math.min(page * limit, total) }} of
          {{ total }} results
        </div>
        <div class="flex gap-2">
          <button
            @click="handlePageChange(page - 1)"
            :disabled="page === 1"
            class="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md"
          >
            {{ page }}
          </span>
          <button
            @click="handlePageChange(page + 1)"
            :disabled="page === totalPages"
            class="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
