<script setup>
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { courseService } from '../services/courseService'

  const route = useRoute()
  const router = useRouter()

  const course = ref(null)
  const modules = ref([])
  const contributors = ref([])
  const loading = ref(true)
  const remainingContributors = ref(0)

  const fetchCourseData = async () => {
    loading.value = true
    try {
      const courseId = route.params.id

      // 1. Fetch Course Detail
      const courseResponse = await courseService.getCourseById(courseId)
      course.value = courseResponse.data

      // 2. Fetch Modules
      const modulesResponse = await courseService.getModules(courseId)
      modules.value = modulesResponse.data

      // 3. Fetch Contributors
      // Fetch 11 to check if there are more than 10
      const contributorsResponse = await courseService.getContributors(courseId, { limit: 11 })

      const allContributors = contributorsResponse.data || []

      if (allContributors.length > 10) {
        contributors.value = allContributors.slice(0, 10)

        if (contributorsResponse.meta && contributorsResponse.meta.total) {
          remainingContributors.value = contributorsResponse.meta.total - 10
        } else {
          remainingContributors.value = allContributors.length - 10
        }
      } else {
        contributors.value = allContributors
        remainingContributors.value = 0
      }
    } catch (error) {
      console.error('Error fetching course data:', error)
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    fetchCourseData()
  })

  const handleJoin = () => {
    // Placeholder for join action
    console.log('Join clicked')
    // For now just alert or log, as requested by prompt "tombol join muncul kalau..."
    // It doesn't explicitly say to implement the join action, but I'll leave a placeholder.
    // If I were to implement it, I'd need a joinCourse method in service.
  }
</script>

<template>
  <div v-if="loading" class="min-h-screen flex items-center justify-center">
    <p class="text-gray-500">Loading course...</p>
  </div>
  <div v-else-if="course" class="min-h-screen bg-gray-50 pb-12">
    <!-- A. Course Header -->
    <div class="bg-white border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="lg:flex lg:items-center lg:justify-between">
          <div class="flex-1 min-w-0">
            <!-- Breadcrumb -->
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
                <img
                  class="h-6 w-6 rounded-full mr-2"
                  :src="
                    course.owner?.avatar ||
                    'https://ui-avatars.com/api/?name=' + (course.owner?.name || 'Unknown')
                  "
                  alt=""
                />
                <span class="font-medium text-gray-900 mr-1">{{ course.owner?.name }}</span>
                <span>(Owner)</span>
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
                {{ course.modules_count }} Modules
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
                {{ course.chapters_count }} Chapters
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
                {{ course.learners_count }} Learners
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
            <span class="sm:ml-3" v-if="course.role === 'guest'">
              <button
                type="button"
                @click="handleJoin"
                class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Join Course
              </button>
            </span>
            <span class="sm:ml-3" v-else>
              <button
                type="button"
                class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-indigo-700 bg-indigo-100 cursor-default"
              >
                {{
                  course.access_level
                    ? course.access_level.charAt(0).toUpperCase() + course.access_level.slice(1)
                    : 'Joined'
                }}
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
            <div class="text-gray-500">
              {{ course.description }}
            </div>
          </section>

          <!-- C. Course Structure (Modules Preview) -->
          <section>
            <h2 class="text-2xl font-bold text-gray-900 mb-4">Course Modules</h2>
            <div class="space-y-4" v-if="modules.length > 0">
              <div
                v-for="module in modules"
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
                        <span class="bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full mr-2"
                          >{{ module.chapters_count || 0 }} Chapters</span
                        >
                        <span
                          v-if="module.status === 'draft'"
                          class="bg-yellow-100 text-yellow-800 py-0.5 px-2 rounded-full"
                        >
                          Draft
                        </span>
                      </div>
                    </div>
                    <!-- Only show view module if user is not guest -->
                    <div class="ml-4 flex-shrink-0" v-if="course.role !== 'guest'">
                      <router-link
                        :to="`/courses/${course.id}/modules/${module.id}`"
                        class="font-medium text-indigo-600 hover:text-indigo-500"
                      >
                        View Module <span aria-hidden="true">&rarr;</span>
                      </router-link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-gray-500 italic">No modules available yet.</div>
          </section>

          <!-- E. Locked State Hint -->
          <div
            v-if="course.role === 'guest'"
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
            <ul class="space-y-4" v-if="contributors.length > 0">
              <li
                v-for="contributor in contributors"
                :key="contributor.user.id"
                class="flex items-center space-x-3"
              >
                <img
                  class="h-10 w-10 rounded-full"
                  :src="
                    contributor.user.avatar ||
                    'https://ui-avatars.com/api/?name=' + contributor.user.name
                  "
                  alt=""
                />
                <div>
                  <p class="text-sm font-medium text-gray-900">{{ contributor.user.name }}</p>
                  <p class="text-xs text-gray-500">
                    {{ contributor.roles.map((r) => r.name).join(', ') }}
                  </p>
                </div>
              </li>
            </ul>
            <div v-else class="text-sm text-gray-500">No contributors found so far.</div>

            <div
              v-if="remainingContributors > 0"
              class="mt-4 text-sm text-gray-500 text-center bg-gray-50 py-2 rounded-md"
            >
              + {{ remainingContributors }} more
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="min-h-screen flex items-center justify-center">
    <p class="text-gray-500">Course not found.</p>
  </div>
</template>
