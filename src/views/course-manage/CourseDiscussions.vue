<script setup>
  import { ref, onMounted, computed, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { discussionService } from '../../services/discussionService'
  import { courseService } from '../../services/courseService'
  import { useAuthStore } from '../../stores/auth'
  import { Policy } from '../../policies'

  const route = useRoute()
  const router = useRouter()
  const courseId = route.params.id

  const discussions = ref([])
  const isLoading = ref(true)
  const modules = ref([])

  const permissions = ref([])
  const courseRoles = ref([])

  const authStore = useAuthStore()

  const currentUser = computed(() => ({
    id: authStore.user?.id,
    name: authStore.user?.name,
    avatar: authStore.user?.avatar,
  }))

  const policyContext = computed(() => ({
    isRealmAdmin: authStore.isAdmin,
    courseRoles: courseRoles.value,
  }))

  // Filters
  const searchDisplay = ref('')
  const filters = ref({
    search: '',
    moduleId: '',
    chapterId: '',
    status: 'All',
    sort: 'newest',
  })

  const availableChapters = ref([])

  const loadMeta = async () => {
    // Load modules for filter dropdown
    try {
      const res = await courseService.getModules(courseId)
      modules.value = res.data
    } catch (e) {
      console.error('Failed to load modules:', e)
    }
  }

  const loadDiscussions = async () => {
    isLoading.value = true

    try {
      const params = {
        page: 1, // Add pagination state if needed in future
        limit: 50,
        sortBy: filters.value.sort,
      }
      if (filters.value.search) params.search = filters.value.search
      if (filters.value.moduleId) params.moduleId = filters.value.moduleId
      if (filters.value.chapterId) params.chapterId = filters.value.chapterId
      
      if (filters.value.status && filters.value.status !== 'All') {
        params.status = filters.value.status.toLowerCase()
      }

      const response = await discussionService.getCourseDiscussions(courseId, params)
      discussions.value = response.data || []
      if (response.meta) {
        if (response.meta.permissions) permissions.value = response.meta.permissions
        if (response.meta.course_roles) courseRoles.value = response.meta.course_roles
      }
    } catch (error) {
      console.error('Failed to load discussions:', error)
    } finally {
      isLoading.value = false
    }
  }

  const getModuleForChapter = (moduleId) => {
    for (const mod of modules.value) {
      if (mod.id === moduleId) {
        return mod
      }
    }
    return null
  }

  onMounted(async () => {
    await loadMeta()
    loadDiscussions()
  })

  // Watch filters
  watch(
    filters,
    () => {
      loadDiscussions()
    },
    { deep: true },
  )

  // Debounce search
  let searchTimeout
  const handleSearch = () => {
    clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => {
      filters.value.search = searchDisplay.value
    }, 300)
  }

  // Watch moduleId change to load chapters and reset chapterId
  watch(
    () => filters.value.moduleId,
    async (newModuleId) => {
      filters.value.chapterId = ''
      if (newModuleId) {
        try {
          const res = await courseService.getChapters(newModuleId)
          availableChapters.value = res.data || res
        } catch (e) {
          console.error('Failed to load chapters:', e)
          availableChapters.value = []
        }
      } else {
        availableChapters.value = []
      }
    },
  )

  // Actions
  const navigateToDiscussion = (discussion) => {
    const mod = getModuleForChapter(discussion.chapter?.module_id)
    if (mod) {
      router.push(`/courses/${courseId}/modules/${mod.id}/chapters/${discussion.chapter?.id}`)
    }
  }

  const deleteDiscussion = async (discussion) => {
    if (confirm('Are you sure you want to delete this discussion thread? This cannot be undone.')) {
      try {
        await discussionService.deleteDiscussion(discussion.id)
        loadDiscussions()
      } catch (e) {
        alert('Failed to delete discussion')
      }
    }
  }

  const toggleStatus = async (discussion) => {
    try {
      await discussionService.toggleStatus(discussion)
      loadDiscussions()
    } catch (e) {
      alert('Failed to change status')
    }
  }

  const formatDate = (isoString) => {
    const date = new Date(isoString)
    if (isNaN(date)) return 'Unknown'
    return (
      date.toLocaleDateString() +
      ' ' +
      date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    )
  }
</script>

<template>
  <div class="p-6">
    <!-- Header -->
    <div class="mb-6">
      <h2 class="text-lg font-medium text-gray-900">Discussions</h2>
      <p class="text-sm text-gray-500">Manage and moderate all discussions across this course.</p>
    </div>

    <!-- Filters -->
    <div
      class="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200 grid grid-cols-1 md:grid-cols-5 gap-4"
    >
      <!-- Search -->
      <div class="md:col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">Search</label>
        <input
          v-model="searchDisplay"
          @input="handleSearch"
          type="text"
          placeholder="Search keywords..."
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        />
      </div>

      <!-- Sort Filter -->
      <div class="md:col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">Sort By</label>
        <select
          v-model="filters.sort"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        >
          <option value="newest">Newest</option>
          <option value="mostReplies">Most Replies</option>
        </select>
      </div>

      <!-- Module Filter -->
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Module</label>
        <select
          v-model="filters.moduleId"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        >
          <option value="">All Modules</option>
          <option v-for="mod in modules" :key="mod.id" :value="mod.id">{{ mod.title }}</option>
        </select>
      </div>

      <!-- Chapter Filter -->
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Chapter</label>
        <select
          v-model="filters.chapterId"
          :disabled="!filters.moduleId"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border disabled:bg-gray-100 disabled:text-gray-400"
        >
          <option value="">All Chapters</option>
          <option v-for="chap in availableChapters" :key="chap.id" :value="chap.id">
            {{ chap.title }}
          </option>
        </select>
      </div>

      <!-- Status Filter -->
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Status</label>
        <select
          v-model="filters.status"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        >
          <option value="All">All Status</option>
          <option value="Open">Open</option>
          <option value="Closed">Closed</option>
        </select>
      </div>
    </div>

    <!-- Table / List -->
    <div class="bg-white rounded-md border border-gray-200 overflow-hidden">
      <ul role="list" class="divide-y divide-gray-200">
        <li
          v-for="discussion in discussions"
          :key="discussion.id"
          class="hover:bg-gray-50 transition duration-150 ease-in-out"
        >
          <div class="px-4 py-4 sm:px-6">
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center gap-3">
                <!-- Creator Info -->
                <div class="flex items-center gap-2">
                  <img
                    :src="discussion.creator?.avatar"
                    class="h-6 w-6 rounded-full border border-gray-200"
                    alt=""
                  />
                  <span class="text-xs font-medium text-gray-900">{{
                    discussion.creator?.name
                  }}</span>
                </div>
                <span class="text-gray-300">|</span>
                <span class="text-xs text-gray-500">
                  {{ getModuleForChapter(discussion.chapter?.module_id)?.title || 'Unknown Module' }} &rsaquo;
                  <span class="font-medium text-gray-700">{{
                    discussion.chapter?.title || 'Unknown Chapter'
                  }}</span>
                </span>
              </div>
              <div class="flex items-center gap-2">
                <span
                  v-if="discussion.is_pinned"
                  class="shrink-0 inline-block px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-800 rounded-full"
                  >Pinned</span
                >
                <span
                  v-if="discussion.status === 'closed'"
                  class="shrink-0 inline-block px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-800 rounded-full"
                  >Closed</span
                >
                <span
                  v-else
                  class="shrink-0 inline-block px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded-full"
                  >Open</span
                >
              </div>
            </div>

            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3 truncate">
                <p class="text-sm font-medium text-indigo-600 truncate">{{ discussion.title }}</p>
              </div>
              <div class="ml-2 shrink-0 flex">
                <p
                  class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800"
                >
                  {{ discussion.replies_count || 0 }} Replies
                </p>
              </div>
            </div>

            <div class="mt-2 sm:flex sm:justify-between">
              <div class="sm:flex">
                <p class="flex items-center text-xs text-gray-500">
                  <!-- Heroicon name: solid/users -->
                  <svg
                    class="shrink-0 mr-1.5 h-4 w-4 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"
                    />
                  </svg>
                  {{ discussion.participant_count || 0 }} Participants
                </p>
              </div>
              <div class="mt-2 flex items-center text-xs text-gray-500 sm:mt-0">
                <svg
                  class="shrink-0 mr-1.5 h-4 w-4 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                    clip-rule="evenodd"
                  />
                </svg>
                <p>
                  Last updated on
                  <time :datetime="discussion.updated_at">{{
                    formatDate(discussion.updated_at)
                  }}</time>
                </p>
              </div>
            </div>
            <!-- Action Footer -->
            <div class="mt-4 pt-3 border-t border-gray-100 flex justify-end gap-3">
              <button
                v-if="Policy.Discussion.canDelete(currentUser, discussion, permissions, policyContext)"
                @click="deleteDiscussion(discussion)"
                class="text-xs font-medium text-red-500 hover:text-red-700"
              >
                Delete
              </button>
              <button
                v-if="Policy.Discussion.canClose(permissions, policyContext)"
                @click="toggleStatus(discussion)"
                class="text-xs font-medium text-gray-500 hover:text-gray-900"
              >
                {{ discussion.status === 'closed' ? 'Re-open' : 'Close' }}
              </button>
              <span class="text-gray-300" v-if="Policy.Discussion.canClose(currentUser, discussion, permissions, policyContext) || Policy.Discussion.canDelete(currentUser, discussion, permissions, policyContext)">|</span>
              <button
                @click="navigateToDiscussion(discussion)"
                class="text-xs font-medium text-indigo-600 hover:text-indigo-900"
              >
                View Discussion
              </button>
            </div>
          </div>
        </li>
        <li
          v-if="discussions.length === 0 && !isLoading"
          class="px-4 py-8 text-center text-gray-500 text-sm"
        >
          No discussions found matching your filters.
        </li>
      </ul>
    </div>
  </div>
</template>
