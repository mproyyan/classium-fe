<script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { courseService } from '../../services/courseService'
  import { useAuthStore } from '../../stores/auth'
  import BaseModal from '../../components/common/BaseModal.vue'
  import { Trash2, FileText, ArrowLeft, Plus } from 'lucide-vue-next'
  import { Policy } from '../../policies'

  const route = useRoute()
  const router = useRouter()
  const courseId = route.params.id
  const moduleId = route.params.moduleId
  const module = ref(null)
  const loading = ref(true)
  const hasOrderChanged = ref(false)

  const userPermissions = ref([])
  const courseRoles = ref([])

  const authStore = useAuthStore()

  const policyContext = computed(() => ({
    isRealmAdmin: authStore.isAdmin,
    courseRoles: courseRoles.value,
  }))

  const canCreate = computed(() => Policy.Chapter.canCreate(userPermissions.value, policyContext.value))
  const canUpdate = computed(() => Policy.Chapter.canUpdate(userPermissions.value, policyContext.value))
  const canDelete = computed(() => Policy.Chapter.canDelete(userPermissions.value, policyContext.value))
  const canReorder = computed(() => Policy.Chapter.canReorder(userPermissions.value, policyContext.value))

  // Modals
  const isCreateModalOpen = ref(false)
  const isDeleteModalOpen = ref(false)
  const modalLoading = ref(false)

  const createForm = ref({ title: '' })
  const chapterToDelete = ref(null)

  const loadModule = async () => {
    loading.value = true
    try {
      const [{ data: mod, meta: modMeta }, { data: chaps, meta: chapsMeta }] = await Promise.all([
        courseService.getModule(courseId, moduleId),
        courseService.getChapters(moduleId),
      ])
      // Combine module details with chapters list
      module.value = { ...mod, chapters: chaps }
      if (chapsMeta) {
        if (chapsMeta.permissions) userPermissions.value = chapsMeta.permissions
        if (chapsMeta.course_roles) courseRoles.value = chapsMeta.course_roles
      }
    } catch (e) {
      console.error('Failed to load module', e)
    }
    hasOrderChanged.value = false
    loading.value = false
  }

  onMounted(loadModule)

  // Create Chapter
  const openCreateModal = () => {
    createForm.value = { title: '' }
    isCreateModalOpen.value = true
  }

  const handleCreate = async () => {
    modalLoading.value = true
    try {
      await courseService.createChapter(courseId, moduleId, {
        ...createForm.value,
        content: 'Draft content',
      })
      await loadModule()
      isCreateModalOpen.value = false
    } catch (e) {
      console.error('Failed to create chapter', e)
    } finally {
      modalLoading.value = false
    }
  }

  // Delete Chapter
  const openDeleteModal = (chapter) => {
    chapterToDelete.value = chapter
    isDeleteModalOpen.value = true
  }

  const handleDelete = async () => {
    if (!chapterToDelete.value) return
    modalLoading.value = true
    try {
      await courseService.deleteChapter(courseId, moduleId, chapterToDelete.value.id)
      await loadModule()
      isDeleteModalOpen.value = false
      chapterToDelete.value = null
    } catch (e) {
      console.error('Failed to delete chapter', e)
    } finally {
      modalLoading.value = false
    }
  }

  // Reorder
  const moveChapter = (index, direction) => {
    if (!module.value || !module.value.chapters) return
    const newChapters = [...module.value.chapters]
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= newChapters.length) return // Swap
    ;[newChapters[index], newChapters[targetIndex]] = [newChapters[targetIndex], newChapters[index]]
    module.value.chapters = newChapters
    hasOrderChanged.value = true
  }

  const saveOrder = async () => {
    loading.value = true
    const orderIds = module.value.chapters.map((c) => c.id)
    try {
      await courseService.reorderChapters(courseId, moduleId, orderIds)
      await loadModule()
    } catch (e) {
      console.error('Failed to reorder chapters', e)
    } finally {
      loading.value = false
    }
  }

  const editChapter = (chapterId) => {
    router.push({ name: 'ChapterEdit', params: { id: courseId, moduleId, chapterId } })
  }

  const goBack = () => {
    router.push({ name: 'CourseModules', params: { id: courseId } })
  }
</script>

<template>
  <div v-if="loading" class="p-6 text-gray-500">Loading module...</div>
  <div v-else class="p-6">
    <!-- Breadcrumb -->
    <nav class="flex items-center mb-6 text-sm text-gray-500">
      <button @click="goBack" class="hover:text-gray-900 flex items-center gap-1">
        <ArrowLeft class="w-4 h-4" /> Modules
      </button>
      <span class="mx-2 text-gray-300">/</span>
      <span class="text-gray-900 font-medium truncate max-w-[200px]">{{ module.title }}</span>
    </nav>

    <!-- Header -->
    <div class="flex items-end justify-between mb-8 border-b border-gray-100 pb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">{{ module.title }}</h1>
        <p class="text-gray-500 text-sm mt-1">Manage chapters and content for this module.</p>
        <span
          :class="[
            module.status === 'published'
              ? 'bg-green-100 text-green-800'
              : 'bg-yellow-100 text-yellow-800',
          ]"
          class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-2 capitalize"
        >
          {{ module.status || 'draft' }}
        </span>
      </div>
      <div class="flex gap-2">
        <button
          v-if="hasOrderChanged"
          @click="saveOrder"
          class="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Save Order
        </button>
        <button
          v-if="canCreate"
          @click="openCreateModal"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Plus class="w-4 h-4" /> Add Chapter
        </button>
      </div>
    </div>

    <!-- Modals -->
    <!-- Create Chapter -->
    <BaseModal
      :isOpen="isCreateModalOpen"
      title="Create New Chapter"
      confirmText="Create Chapter"
      :isLoading="modalLoading"
      @close="isCreateModalOpen = false"
      @confirm="handleCreate"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Chapter Title</label>
          <input
            v-model="createForm.title"
            type="text"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border px-3 py-2"
          />
        </div>
      </div>
    </BaseModal>

    <!-- Delete Chapter -->
    <BaseModal
      :isOpen="isDeleteModalOpen"
      title="Delete Chapter"
      confirmText="Delete"
      cancelText="Cancel"
      type="danger"
      :isLoading="modalLoading"
      @close="isDeleteModalOpen = false"
      @confirm="handleDelete"
    >
      <p class="text-sm text-gray-500">
        Are you sure you want to delete chapter <strong>{{ chapterToDelete?.title }}</strong
        >? This action cannot be undone.
      </p>
    </BaseModal>

    <!-- Chapters List -->
    <div
      v-if="!module.chapters || module.chapters.length === 0"
      class="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300"
    >
      <p class="text-gray-500">This module has no chapters yet.</p>
      <button
        v-if="canCreate"
        @click="openCreateModal"
        class="mt-2 text-indigo-600 hover:text-indigo-800 font-medium"
      >
        Create First Chapter
      </button>
    </div>

    <div v-else class="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <ul class="divide-y divide-gray-200">
        <li
          v-for="(chapter, index) in module.chapters"
          :key="chapter.id"
          class="p-4 hover:bg-gray-50 flex items-center justify-between transition-colors"
        >
          <div class="flex items-center gap-3">
            <div v-if="canReorder" class="flex flex-col gap-1">
              <button
                @click="moveChapter(index, -1)"
                :disabled="index === 0"
                class="text-gray-400 hover:text-gray-600 disabled:opacity-30"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-3 w-3"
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
                @click="moveChapter(index, 1)"
                :disabled="index === module.chapters.length - 1"
                class="text-gray-400 hover:text-gray-600 disabled:opacity-30"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-3 w-3"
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
            <div class="flex flex-col gap-0.5">
              <p class="text-sm font-medium text-gray-900">{{ chapter.title }}</p>
              <span
                :class="[
                  chapter.status === 'published'
                    ? 'text-green-600 bg-green-50'
                    : 'text-yellow-600 bg-yellow-50',
                ]"
                class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium w-fit capitalize"
              >
                {{ chapter.status }}
              </span>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <button
              v-if="canUpdate"
              @click="editChapter(chapter.id)"
              class="text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1"
            >
              <FileText class="w-4 h-4" /> Edit Content
            </button>
            <button
              v-if="canDelete"
              @click="openDeleteModal(chapter)"
              class="text-gray-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-md transition-colors"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
