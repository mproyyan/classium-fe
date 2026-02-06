<template>
  <div v-if="course" class="min-h-screen bg-gray-50 pb-12">
    <!-- A. Course Header -->
    <div class="bg-white border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="lg:flex lg:items-center lg:justify-between">
          <div class="flex-1 min-w-0">
            <!-- Breadcrumb (Optional but good) -->
            <nav class="flex mb-4" aria-label="Breadcrumb">
              <ol class="flex items-center space-x-4">
                <li>
                  <div>
                    <router-link
                      to="/courses"
                      class="text-sm font-medium text-gray-500 hover:text-gray-700"
                      >Courses</router-link
                    >
                  </div>
                </li>
                <li>
                  <div class="flex items-center">
                    <svg
                      class="flex-shrink-0 h-5 w-5 text-gray-400"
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
                    <span class="ml-4 text-sm font-medium text-gray-500" aria-current="page">{{
                      course.title
                    }}</span>
                  </div>
                </li>
              </ol>
            </nav>

            <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:text-4xl sm:truncate">
              {{ course.title }}
            </h1>
            <p class="mt-2 text-lg text-gray-500">
              {{ course.description }}
            </p>

            <div class="mt-6 flex flex-col sm:flex-row sm:flex-wrap sm:space-x-6">
              <div class="mt-2 flex items-center text-sm text-gray-500">
                <img class="h-6 w-6 rounded-full mr-2" :src="course.owner.avatar" alt="" />
                <span class="font-medium text-gray-900 mr-1">{{ course.owner.name }}</span>
                <span>({{ course.owner.role }})</span>
              </div>
              <div class="mt-2 flex items-center text-sm text-gray-500">
                <svg
                  class="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
                {{ course.stats.modules }} Modules
              </div>
              <div class="mt-2 flex items-center text-sm text-gray-500">
                <svg
                  class="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                {{ course.stats.chapters }} Chapters
              </div>
              <div class="mt-2 flex items-center text-sm text-gray-500">
                <svg
                  class="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
                {{ course.stats.contributors }} Contributors
              </div>
            </div>
          </div>
          <div class="mt-5 flex lg:mt-0 lg:ml-4">
            <span class="hidden sm:block">
              <button
                type="button"
                @click="$router.push('/courses')"
                class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Back to Courses
              </button>
            </span>
            <span class="sm:ml-3">
              <button
                type="button"
                @click="handleJoin"
                class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                {{ isJoined ? 'Continue Learning' : 'Join Course' }}
              </button>
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Left Column: content -->
        <div class="lg:col-span-2 space-y-8">
          <!-- B. About This Course -->
          <section>
            <h2 class="text-2xl font-bold text-gray-900 mb-4">About this course</h2>
            <div class="prose prose-blue text-gray-500" v-html="course.longDescription"></div>
          </section>

          <!-- C. Course Structure (Modules Preview) -->
          <section>
            <h2 class="text-2xl font-bold text-gray-900 mb-4">Course Modules</h2>
            <div class="space-y-4">
              <div
                v-for="module in course.modules"
                :key="module.id"
                class="bg-white overflow-hidden shadow rounded-lg border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div class="px-4 py-5 sm:p-6">
                  <div class="flex items-center justify-between">
                    <div>
                      <h3 class="text-lg leading-6 font-medium text-gray-900">
                        {{ module.title }}
                      </h3>
                      <p class="mt-1 max-w-2xl text-sm text-gray-500">{{ module.description }}</p>
                      <div class="mt-2 flex items-center text-xs text-gray-400">
                        <span class="bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full"
                          >{{ module.chaptersCount }} Chapters</span
                        >
                      </div>
                    </div>
                    <div class="ml-4 flex-shrink-0">
                      <router-link
                        :to="`/modules/${module.id}`"
                        class="font-medium text-indigo-600 hover:text-indigo-500"
                      >
                        View Module <span aria-hidden="true">&rarr;</span>
                      </router-link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- E. Locked State Hint -->
          <div
            v-if="!isJoined"
            class="rounded-md bg-gray-50 p-4 border border-gray-200 text-center"
          >
            <div class="flex justify-center">
              <svg
                class="h-5 w-5 text-gray-400 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              <p class="text-sm text-gray-500">
                Join this course to access chapters and discussions.
              </p>
            </div>
          </div>
        </div>

        <!-- Right Column: Contributors & Meta -->
        <div class="lg:col-span-1 space-y-8">
          <!-- D. Contributors -->
          <div class="bg-white shadow rounded-lg p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Contributors</h3>
            <ul class="space-y-4">
              <li
                v-for="contributor in course.contributors"
                :key="contributor.name"
                class="flex items-center space-x-3"
              >
                <img class="h-10 w-10 rounded-full" :src="contributor.avatar" alt="" />
                <div>
                  <p class="text-sm font-medium text-gray-900">{{ contributor.name }}</p>
                  <p class="text-xs text-gray-500">{{ contributor.role }}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="min-h-screen flex items-center justify-center">
    <p class="text-gray-500">Loading course...</p>
    <!-- Or Course Not Found state -->
  </div>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { getCourseById } from '../mocks/courseDetailData'

  const route = useRoute()
  const router = useRouter()
  const course = ref(null)
  const isJoined = ref(false) // Mock state

  onMounted(() => {
    const courseId = route.params.id
    // Use mock data
    // For demo purposes, we'll try to get the specific course, or fallback to the first one if using UUID placeholder
    const foundCourse =
      getCourseById(courseId) || getCourseById('f47ac10b-58cc-4372-a567-0e02b2c3d479')

    if (foundCourse) {
      course.value = foundCourse
      // Mock joined state based on user role or random
      isJoined.value = course.value.role !== 'None'
    }
  })

  const handleJoin = () => {
    if (isJoined.value) {
      // Navigate to first module or last accessed
      if (course.value.modules.length > 0) {
        router.push(`/modules/${course.value.modules[0].id}`)
      }
    } else {
      // Mock Join action
      isJoined.value = true
      // Ideally show a toast or notification
      console.log('Joined course!')
    }
  }
</script>
