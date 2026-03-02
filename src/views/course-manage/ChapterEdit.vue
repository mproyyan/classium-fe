<script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { courseService } from '../../services/courseService'
  import { useAuthStore } from '../../stores/auth'
  import { Policy } from '../../policies'

  const route = useRoute()
  const router = useRouter()
  const { id: courseId, moduleId, chapterId } = route.params

  const chapter = ref({ title: '', content: '', status: 'Draft' })
  const loading = ref(true)
  const saving = ref(false)

  const userPermissions = ref([])
  const courseRoles = ref([])

  const authStore = useAuthStore()

  const policyContext = computed(() => ({
    isRealmAdmin: authStore.isAdmin,
    courseRoles: courseRoles.value,
  }))

  const canUpdate = computed(() => Policy.Chapter.canUpdate(userPermissions.value, policyContext.value))

  const loadChapter = async () => {
    loading.value = true
    try {
      const response = await courseService.getChapter(moduleId, chapterId)
      if (response.data) chapter.value = response.data
      
      if (response.meta) {
        if (response.meta.permissions) userPermissions.value = response.meta.permissions
        if (response.meta.course_roles) courseRoles.value = response.meta.course_roles
      }
    } catch (e) {
      console.error('Failed to load chapter', e)
    }
    loading.value = false
  }

  onMounted(loadChapter)

  const save = async () => {
    if (!canUpdate.value) return
    saving.value = true
    try {
      await courseService.updateChapter(courseId, moduleId, chapterId, {
        title: chapter.value.title,
        content: chapter.value.content,
        status: chapter.value.status,
      })
      alert('Chapter saved!')
    } catch (e) {
      console.error('Failed to save chapter', e)
      alert('Failed to save chapter')
    } finally {
      saving.value = false
    }
  }

  const goBack = () => {
    router.push({ name: 'ModuleManage', params: { id: courseId, moduleId } })
  }

  const togglePublish = async () => {
    if (!canUpdate.value) return
    chapter.value.status = chapter.value.status === 'published' ? 'draft' : 'published'
    await save()
  }
</script>

<template>
  <div v-if="loading" class="h-screen flex items-center justify-center text-gray-500">
    Loading editor...
  </div>
  <div v-else class="h-screen flex flex-col bg-white">
    <!-- Top Bar -->
    <div class="h-16 border-b border-gray-200 flex items-center justify-between px-6 bg-white">
      <div class="flex items-center gap-4">
        <button @click="goBack" class="text-gray-500 hover:text-gray-900">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </button>
        <input
          v-model="chapter.title"
          type="text"
          :disabled="!canUpdate"
          class="text-lg font-medium text-gray-900 border-none focus:ring-0 placeholder-gray-400 disabled:bg-gray-50"
          placeholder="Chapter Title"
        />
        <span
          :class="[
            chapter.status === 'published'
              ? 'bg-green-100 text-green-800'
              : 'bg-yellow-100 text-yellow-800',
          ]"
          class="px-2 py-0.5 rounded text-xs font-medium capitalize"
        >
          {{ chapter.status }}
        </span>
      </div>
      <div v-if="canUpdate" class="flex items-center gap-3">
        <span class="text-sm text-gray-400" v-if="saving">Saving...</span>
        <button
          @click="save"
          class="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
        >
          Save
        </button>
        <button
          @click="togglePublish"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          {{ chapter.status === 'published' ? 'Unpublish' : 'Publish' }}
        </button>
      </div>
    </div>

    <!-- Main Editor Area -->
    <div class="flex-1 overflow-hidden flex">
      <!-- Editor -->
      <div class="flex-1 overflow-y-auto p-4 flex justify-center bg-gray-50">
        <div
          class="w-full max-w-4xl bg-white shadow-sm rounded-lg min-h-[calc(100vh-160px)] flex flex-col border border-gray-200"
        >
          <QuillEditor
            v-if="canUpdate"
            v-model:content="chapter.content"
            contentType="html"
            theme="snow"
            toolbar="full"
            placeholder="Start writing your chapter content here..."
            class="flex-1 flex flex-col prose-lms max-w-none"
          />
          <div v-else class="flex-1 flex flex-col prose-lms max-w-none p-4 mt-12 bg-gray-50 text-gray-700" v-html="chapter.content"></div>
        </div>
      </div>

      <!-- Sidebar (Meta) -->
      <div class="w-80 border-l border-gray-200 bg-white p-6 hidden lg:block overflow-y-auto">
        <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
          Chapter Settings
        </h3>

        <div class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700">Estimated Reading Time</label>
            <div class="mt-1 relative rounded-md shadow-sm">
              <input
                type="text"
                class="block w-full sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border px-3 py-2"
                placeholder="e.g. 5 mins"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Video URL (Optional)</label>
            <input
              type="text"
              class="mt-1 block w-full sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border px-3 py-2"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
