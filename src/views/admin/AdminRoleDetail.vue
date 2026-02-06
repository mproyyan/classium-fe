<template>
  <div>
    <div class="mb-6">
      <router-link
        to="/admin/roles"
        class="text-indigo-600 hover:text-indigo-800 mb-2 inline-block"
      >
        &larr; Back to Roles
      </router-link>
      <h2 class="text-2xl font-bold text-gray-800" v-if="role">
        Manage Permissions: {{ role.name }}
      </h2>
      <div v-else class="h-8 bg-gray-200 rounded w-1/3 animate-pulse"></div>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-600 p-4 rounded-lg">
      {{ error }}
    </div>

    <div v-else>
      <div class="bg-white shadow rounded-lg p-6 mb-6">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-medium text-gray-900">Permissions</h3>
          <button
            @click="savePermissions"
            :disabled="saving"
            class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center"
          >
            <span
              v-if="saving"
              class="animate-spin h-4 w-4 border-b-2 border-white rounded-full mr-2"
            ></span>
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>

        <div class="space-y-6">
          <div
            v-for="(group, groupName) in groupedPermissions"
            :key="groupName"
            class="border-b border-gray-100 pb-4 last:border-0"
          >
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center">
                <input
                  type="checkbox"
                  :checked="isGroupSelected(group)"
                  @change="toggleGroup(group, $event)"
                  class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mr-2"
                />
                <h4 class="text-md font-semibold text-gray-700 capitalize mb-0">
                  {{ formatGroupName(groupName) }}
                </h4>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 ml-6">
              <label
                v-for="permission in group"
                :key="permission.id || permission.name || permission"
                class="flex items-center space-x-3 p-2 rounded hover:bg-gray-50 cursor-pointer border border-transparent hover:border-gray-200 transition"
              >
                <input
                  type="checkbox"
                  :value="permission.id"
                  v-model="selectedPermissions"
                  class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <span class="text-gray-700 text-sm">
                  {{ formatPermissionLabel(permission.name || permission) }}
                </span>
              </label>
            </div>
          </div>
        </div>

        <div class="mt-6 flex justify-end">
          <button
            @click="savePermissions"
            :disabled="saving"
            class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center"
          >
            <span
              v-if="saving"
              class="animate-spin h-4 w-4 border-b-2 border-white rounded-full mr-2"
            ></span>
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref, onMounted, computed } from 'vue'
  import { useRoute } from 'vue-router'
  import api from '../../api/axios'

  const route = useRoute()

  const roleId = route.params.id

  const role = ref(null)
  const allPermissions = ref([])
  const selectedPermissions = ref([])
  const loading = ref(true)
  const saving = ref(false)
  const error = ref(null)

  const fetchData = async () => {
    try {
      loading.value = true
      const [roleRes, permissionsRes] = await Promise.all([
        api.get(`/roles/${roleId}`),
        api.get('/roles/permissions'),
      ])

      // Handle role response
      role.value = roleRes.data.data || roleRes.data

      // Handle permissions response
      // Assuming GET /roles/permissions returns an array of permission objects or strings
      allPermissions.value = permissionsRes.data.data || permissionsRes.data

      // Set initial selected permissions based on what the role currently has
      if (role.value.permissions && Array.isArray(role.value.permissions)) {
        const selectedIds = []

        role.value.permissions.forEach((rolePerm) => {
          // Find the matching permission in the master list (allPermissions)
          // This ensures we use the EXACT id value that is bound to the checkboxes
          const match = allPermissions.value.find((ap) => {
            // 1. Match by ID (handling string/number differences with loose equality)
            if (rolePerm.id && ap.id == rolePerm.id) return true

            // 2. Match by Name (if available in rolePerm object)
            if (rolePerm.name && ap.name === rolePerm.name) return true

            // 3. Match if rolePerm is just a Name string
            if (typeof rolePerm === 'string' && ap.name === rolePerm) return true

            // 4. Match if rolePerm is just an ID (primitive)
            if ((typeof rolePerm === 'string' || typeof rolePerm === 'number') && ap.id == rolePerm)
              return true

            return false
          })

          if (match) {
            selectedIds.push(match.id)
          }
        })

        // Deduplicate just in case
        selectedPermissions.value = [...new Set(selectedIds)]
      }
    } catch (err) {
      console.error('Error fetching data:', err)
      error.value = 'Failed to load role data. Please try again.'
    } finally {
      loading.value = false
    }
  }

  const groupedPermissions = computed(() => {
    const groups = {}

    allPermissions.value.forEach((p) => {
      const name = typeof p === 'string' ? p : p.name
      // Split by dot. Everything before the last dot is the group.
      const parts = name.split('.')
      let groupName = 'General'

      if (parts.length > 1) {
        groupName = parts.slice(0, parts.length - 1).join('.')
      }

      if (!groups[groupName]) {
        groups[groupName] = []
      }
      groups[groupName].push(p)
    })

    return groups
  })

  const formatGroupName = (name) => {
    return name.replace(/\./g, ' › ')
  }

  const formatPermissionLabel = (name) => {
    const parts = name.split('.')
    const action = parts[parts.length - 1] // Return the last part (action)

    // Replace underscores with spaces and capitalize each word
    return action
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  const isGroupSelected = (groupPermissions) => {
    if (!groupPermissions || groupPermissions.length === 0) return false
    // Check if every permission in the group is in selectedPermissions
    return groupPermissions.every((p) => selectedPermissions.value.includes(p.id))
  }

  const toggleGroup = (groupPermissions, event) => {
    const isChecked = event.target.checked

    groupPermissions.forEach((p) => {
      const pId = p.id
      if (isChecked) {
        // If checking, add if not already present
        if (!selectedPermissions.value.includes(pId)) {
          selectedPermissions.value.push(pId)
        }
      } else {
        // If unchecking, remove
        const index = selectedPermissions.value.indexOf(pId)
        if (index > -1) {
          selectedPermissions.value.splice(index, 1)
        }
      }
    })
  }

  const savePermissions = async () => {
    try {
      saving.value = true
      await api.put(`/roles/${roleId}/permissions`, {
        permissions: selectedPermissions.value,
      })
      // Show success notification (optional using toast, but for now just clear error)
      error.value = null
      alert('Permissions updated successfully!') // Simple feedback
    } catch (err) {
      console.error('Error saving permissions:', err)
      error.value = 'Failed to update permissions.'
    } finally {
      saving.value = false
    }
  }

  onMounted(() => {
    fetchData()
  })
</script>
