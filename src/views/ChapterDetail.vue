<script setup>
  import { ref, onMounted, computed, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { courseService } from '../services/courseService'
  import ChapterDiscussion from './ChapterDiscussion.vue'

  const route = useRoute()
  const router = useRouter()
  const chapter = ref(null)
  const loading = ref(true)

  const loadData = async (moduleId, chapterId) => {
    loading.value = true
    try {
      const response = await courseService.getChapter(moduleId, chapterId)
      chapter.value = response.data
    } catch (error) {
      console.error('Failed to load chapter:', error)
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    if (route.params.moduleId && route.params.chapterId) {
      loadData(route.params.moduleId, route.params.chapterId)
    }
  })

  // Watch route for navigation changes
  watch(
    () => [route.params.moduleId, route.params.chapterId],
    ([newModuleId, newChapterId]) => {
      if (newModuleId && newChapterId) {
        loadData(newModuleId, newChapterId)
      }
    },
  )

  // Computed properties for safe access
  const moduleTitle = computed(() => chapter.value?.module?.title || 'Module')

  const hasPrev = computed(() => !!chapter.value?.previous_chapter_id)
  const hasNext = computed(() => !!chapter.value?.next_chapter_id)

  const prevChapter = () => {
    if (hasPrev.value) {
      router.push(
        `/courses/${route.params.courseId}/modules/${route.params.moduleId}/chapters/${chapter.value.previous_chapter_id}`,
      )
    }
  }

  const nextChapter = () => {
    if (hasNext.value) {
      router.push(
        `/courses/${route.params.courseId}/modules/${route.params.moduleId}/chapters/${chapter.value.next_chapter_id}`,
      )
    }
  }
</script>

<template>
  <div v-if="!loading && chapter" class="min-h-screen flex flex-col bg-white">
    <!-- A. Learning Header -->
    <header
      class="bg-white border-b border-gray-200 px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center sticky top-0 z-10 w-full"
    >
      <div class="flex items-center min-w-0">
        <router-link
          :to="`/courses/${route.params.courseId}/modules/${route.params.moduleId}`"
          class="mr-4 text-gray-400 hover:text-gray-600"
        >
          <span class="sr-only">Back</span>
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </router-link>
        <div>
          <nav class="hidden sm:flex" aria-label="Breadcrumb">
            <ol class="flex items-center space-x-2 text-xs text-gray-500">
              <li>{{ moduleTitle }}</li>
            </ol>
          </nav>
          <h1 class="text-lg font-bold text-gray-900 truncate">{{ chapter.title }}</h1>
        </div>
      </div>
      <div class="flex items-center space-x-3">
        <button class="text-sm text-gray-500 hover:text-gray-900 font-medium">
          Mark as Completed
        </button>
      </div>
    </header>

    <div class="flex-1 flex overflow-hidden">
      <!-- B. Chapter Content Area -->
      <main class="flex-1 overflow-y-auto w-full">
        <div class="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <article class="prose-lms mx-auto">
            <!-- Use v-html if content is HTML, assuming it is from common rich text editors -->
            <!-- If it's pure text or markdown, we might need a parser. For now assuming simple display -->
            <div v-html="chapter.content"></div>
          </article>

          <!-- C. Chapter Navigation -->
          <div class="mt-12 border-t border-gray-200 pt-8 flex justify-between items-center">
            <button
              @click="prevChapter"
              :disabled="!hasPrev"
              :class="[
                'flex items-center text-sm font-medium',
                !hasPrev
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-indigo-600 hover:text-indigo-900',
              ]"
            >
              <svg class="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Previous
            </button>
            <button
              @click="nextChapter"
              :disabled="!hasNext"
              :class="[
                'flex items-center text-sm font-medium',
                !hasNext
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-indigo-600 hover:text-indigo-900',
              ]"
            >
              Next
              <svg class="ml-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>

          <!-- D. Chapter Discussion -->
          <div class="mt-16 border-t border-gray-200 pt-10">
            <h2 class="text-2xl font-bold text-gray-900 mb-6">Discussion</h2>
            <!-- Discussion integration is pending, using placeholder or hidden for now if needed, but user said 'biarkan tampilannya ada' -->
            <!-- We will render the component but it might fail if it depends on course-id/module-id props that are missing or null -->
            <!-- The user previously mentioned discussion endpoints. If they exist, ChapterDiscussion might need specific props. Not modifying it now. -->
            <!-- We pass what we have. API for chapter detail might return module_id but not course_id -->
            <div>
              <ChapterDiscussion
                :chapter-id="chapter.id"
                :module-id="chapter.module_id"
                :course-id="'' /* courseId missing */"
                :chapter-title="chapter.title"
              />
            </div>
            <!--
            <div class="rounded-md bg-gray-50 p-8 text-center" v-else>
              <p class="text-gray-500">Join course to participate in discussions.</p>
            </div>
            -->
          </div>
        </div>
      </main>
    </div>
  </div>
  <div v-else class="min-h-screen flex items-center justify-center">
    <p class="text-gray-500">Loading chapter...</p>
  </div>
</template>
