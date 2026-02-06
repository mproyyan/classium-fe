<template>
  <div v-if="chapter" class="min-h-screen flex flex-col bg-white">
    <!-- A. Learning Header -->
    <header
      class="bg-white border-b border-gray-200 px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center sticky top-0 z-10 w-full"
    >
      <div class="flex items-center min-w-0">
        <router-link :to="`/modules/${module.id}`" class="mr-4 text-gray-400 hover:text-gray-600">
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
              <li>{{ course.title }}</li>
              <li>
                <svg class="h-4 w-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
              </li>
              <li>{{ module.title }}</li>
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
        <div class="max-w-3xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <article class="prose prose-indigo lg:prose-lg mx-auto">
            <!-- Dummy content generator -->
            <h2>Introduction</h2>
            <p>
              In this chapter, we will explore the core concepts of {{ title }}. Understanding this
              is crucial for building scalable applications.
            </p>

            <div
              class="bg-gray-800 rounded-md p-4 text-white overflow-x-auto my-6 font-mono text-sm"
            >
              <code
                >// Example Code package main import "fmt" func main() { fmt.Println("Hello
                Classium!") }</code
              >
            </div>

            <h3>Key Concepts</h3>
            <ul>
              <li>Concept A: The foundation</li>
              <li>Concept B: The building block</li>
              <li>Concept C: The advanced technique</li>
            </ul>

            <p>Remember to practice what you learn here. The best way to learn is by doing.</p>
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
            <div v-if="isJoined">
              <ChapterDiscussion
                :chapter-id="chapter.id"
                :module-id="module.id"
                :course-id="course.id"
                :chapter-title="chapter.title"
              />
            </div>
            <div class="rounded-md bg-gray-50 p-8 text-center" v-else>
              <p class="text-gray-500">Join course to participate in discussions.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
  <div v-else class="min-h-screen flex items-center justify-center">
    <p class="text-gray-500">Loading chapter...</p>
  </div>
</template>

<script setup>
  import { ref, onMounted, computed, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { getChapterById } from '../mocks/courseDetailData'
  import ChapterDiscussion from './ChapterDiscussion.vue'

  const route = useRoute()
  const router = useRouter()
  const chapter = ref(null)
  const module = ref(null)
  const course = ref(null)

  onMounted(() => loadData(route.params.id))

  // Watch route for navigation changes
  watch(
    () => route.params.id,
    (newId) => {
      loadData(newId)
    },
  )

  const loadData = (chapterId) => {
    const data = getChapterById(chapterId) || getChapterById('c1-m1-ch1')
    if (data) {
      chapter.value = data.chapter
      module.value = data.module
      course.value = data.course
    }
  }

  const isJoined = computed(() => course.value?.role !== 'None')

  const currentChapterIndex = computed(() => {
    if (!module.value || !chapter.value) return -1
    return module.value.chapters.findIndex((c) => c.id === chapter.value.id)
  })

  const hasPrev = computed(() => currentChapterIndex.value > 0)
  const hasNext = computed(
    () => currentChapterIndex.value < (module.value?.chapters.length || 0) - 1,
  )

  const prevChapter = () => {
    if (hasPrev.value) {
      const prevId = module.value.chapters[currentChapterIndex.value - 1].id
      router.push(`/modules/${module.value.id}/chapters/${prevId}`)
    }
  }

  const nextChapter = () => {
    if (hasNext.value) {
      const nextId = module.value.chapters[currentChapterIndex.value + 1].id
      router.push(`/modules/${module.value.id}/chapters/${nextId}`)
    }
  }
</script>
