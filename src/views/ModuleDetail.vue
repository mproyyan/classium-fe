<script setup>
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { courseService } from '../services/courseService'

  const route = useRoute()
  const router = useRouter()

  const module = ref(null)
  const chapters = ref([])
  const course = ref(null)
  const isJoined = ref(false)
  const loading = ref(true)

  const fetchData = async () => {
    loading.value = true
    try {
      const { courseId, moduleId } = route.params

      // Fetch Module Detail
      const moduleResponse = await courseService.getModule(courseId, moduleId)
      module.value = moduleResponse.data

      // Fetch Chapters separately
      const chaptersResponse = await courseService.getChapters(moduleId)
      chapters.value = chaptersResponse.data

      // Fetch Course Detail for Role check
      const courseResponse = await courseService.getCourseById(courseId)
      course.value = courseResponse.data

      if (course.value) {
        isJoined.value = course.value.role !== 'guest'
      }
    } catch (error) {
      console.error('Failed to fetch module details:', error)
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    fetchData()
  })

  // Placeholder action
  const handleJoin = () => {
    alert('Join functionality to be implemented')
  }
</script>

<template>
  <div v-if="loading" class="min-h-screen flex items-center justify-center">
    <p class="text-gray-500">Loading module...</p>
  </div>
  <div v-else-if="module" class="min-h-screen bg-gray-50 pb-12">
    <!-- A. Module Header -->
    <div class="bg-indigo-600 pb-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <nav class="flex mb-8" aria-label="Breadcrumb">
          <ol class="flex items-center space-x-4">
            <li>
              <div>
                <router-link to="/courses" class="text-indigo-200 hover:text-white"
                  >Courses</router-link
                >
              </div>
            </li>
            <li>
              <div class="flex items-center">
                <svg
                  class="flex-shrink-0 h-5 w-5 text-indigo-200"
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
                <router-link
                  :to="`/courses/${course?.id}`"
                  class="ml-4 text-indigo-200 hover:text-white"
                  >{{ course?.title }}</router-link
                >
              </div>
            </li>
            <li>
              <div class="flex items-center">
                <svg
                  class="flex-shrink-0 h-5 w-5 text-indigo-200"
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
                <span class="ml-4 text-white font-medium" aria-current="page">{{
                  module.title
                }}</span>
              </div>
            </li>
          </ol>
        </nav>
        <h1 class="text-3xl font-bold text-white mb-2">{{ module.title }}</h1>
        <p class="text-indigo-100 text-lg max-w-3xl">{{ module.description }}</p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16">
      <!-- C. Join Prompt (Sticky / Inline) if not joined -->
      <div
        v-if="!isJoined"
        class="bg-white rounded-lg shadow-lg p-6 mb-8 border-l-4 border-yellow-400 flex flex-col sm:flex-row items-center justify-between"
      >
        <div class="mb-4 sm:mb-0">
          <h3 class="text-lg font-medium text-gray-900">
            You need to join this course to access the chapters.
          </h3>
          <p class="text-sm text-gray-500">
            Unlock full access to all chapters, discussions, and resources.
          </p>
        </div>
        <button
          @click="handleJoin"
          class="w-full sm:w-auto px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm"
        >
          Join Course
        </button>
      </div>

      <!-- B. Chapter List -->
      <div class="bg-white rounded-lg shadow hidden sm:block">
        <!-- Desktop Table-ish view -->
        <ul class="divide-y divide-gray-200" v-if="chapters && chapters.length > 0">
          <li v-for="chapter in chapters" :key="chapter.id">
            <div
              :class="[
                'block',
                !isJoined ? 'bg-gray-50 opacity-75 cursor-not-allowed' : 'hover:bg-gray-50',
              ]"
            >
              <div class="px-4 py-4 sm:px-6 flex items-center justify-between">
                <div class="flex items-center">
                  <span
                    class="flex-shrink-0 bg-indigo-100 text-indigo-600 h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium mr-4"
                  >
                    {{ chapter.position || chapter.order || '#' }}
                  </span>
                  <div>
                    <p class="text-sm font-medium text-indigo-600 truncate flex items-center">
                      {{ chapter.title }}
                      <span
                        v-if="chapter.status === 'draft'"
                        class="ml-2 bg-yellow-100 text-yellow-800 py-0.5 px-2 rounded-full text-xs"
                      >
                        Draft
                      </span>
                      <svg
                        v-if="!isJoined"
                        class="ml-2 h-4 w-4 text-gray-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fill-rule="evenodd"
                          d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                          clip-rule="evenodd"
                        />
                      </svg>
                    </p>
                  </div>
                </div>
                <div class="flex-shrink-0">
                  <button
                    v-if="isJoined"
                    @click="
                      $router.push(
                        `/courses/${course.id}/modules/${module.id}/chapters/${chapter.id}`,
                      )
                    "
                    class="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
                  >
                    Start Learning
                  </button>
                  <span
                    v-else
                    class="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full text-gray-500 bg-gray-100"
                  >
                    Locked
                  </span>
                </div>
              </div>
            </div>
          </li>
        </ul>
        <div v-else class="p-6 text-center text-gray-500 italic">
          No chapters available in this module.
        </div>
      </div>
    </div>
  </div>
  <div v-else class="min-h-screen flex items-center justify-center">
    <p class="text-gray-500">Module not found.</p>
  </div>
</template>
