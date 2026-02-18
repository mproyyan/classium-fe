<script setup>
  import { ref, onMounted, watch } from 'vue'
  import { useRouter } from 'vue-router'
  import { Plus, Compass, BookOpen } from 'lucide-vue-next'
  import { courseService } from '../services/courseService'
  import CourseCard from '../components/common/CourseCard.vue'

  const activeTab = ref('owned') // 'owned', 'contributed', 'learning'

  const tabs = [
    { id: 'owned', label: 'Owned' },
    { id: 'contributed', label: 'Contributed' },
    { id: 'learning', label: 'Learning' },
  ]

  const coursesData = ref({
    owned: [],
    contributed: [],
    learning: [],
  })

  const pagination = ref({
    owned: { total: 0, total_page: 1, limit: 12 },
    contributed: { total: 0, total_page: 1, limit: 12 },
    learning: { total: 0, total_page: 1, limit: 12 },
  })

  const loading = ref({
    owned: false,
    contributed: false,
    learning: false,
  })

  const page = ref({
    owned: 1,
    contributed: 1,
    learning: 1,
  })

  const LIMIT = 12

  const mapTabToMyCourseParam = (tab) => {
    switch (tab) {
      case 'owned':
        return 'owned'
      case 'contributed':
        return 'contributed'
      case 'learning':
        return 'enrolled'
      default:
        return 'owned'
    }
  }

  const fetchCourses = async (tab) => {
    loading.value[tab] = true
    try {
      const myCourseParam = mapTabToMyCourseParam(tab)
      const response = await courseService.getCourses({
        myCourse: myCourseParam,
        page: page.value[tab],
        limit: LIMIT,
      })
      coursesData.value[tab] = response.data || []
      pagination.value[tab] = response.meta.pagination || {}
    } catch (e) {
      console.error(`Failed to fetch ${tab} courses`, e)
    } finally {
      loading.value[tab] = false
    }
  }

  onMounted(() => {
    fetchCourses(activeTab.value)
  })

  watch(activeTab, (newTab) => {
    // Ideally we might want to cache or refetch on every tab switch.
    // Let's refetch to keep data fresh, or check if empty.
    // For now, let's fetch if empty or always fetch to ensure freshness.
    // Let's fetch always.
    fetchCourses(newTab)
  })

  const changePage = (delta) => {
    const currentTab = activeTab.value
    const newPage = page.value[currentTab] + delta
    if (newPage > 0 && newPage <= (pagination.value[currentTab]?.total_page || 1)) {
      page.value[currentTab] = newPage
      fetchCourses(currentTab)
    }
  }

  const router = useRouter()

  const createNewCourse = async () => {
    try {
      const newCourseKey = await courseService.createCourse({
        title: 'Your Title',
        description: 'Your Description',
      })

      if (newCourseKey && newCourseKey.course_id) {
        router.push(`/courses/${newCourseKey.course_id}/manage`)
      }
    } catch (e) {
      console.error('Failed to create course', e)
    }
  }
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
    <!-- Page Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 tracking-tight">My Courses</h1>
      <p class="text-gray-500 mt-2 text-lg">Courses you own, contribute to, or learn from</p>
    </div>

    <!-- Tabs -->
    <div class="border-b border-gray-200 mb-8">
      <nav class="-mb-px flex space-x-8" aria-label="Tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            activeTab === tab.id
              ? 'border-indigo-500 text-indigo-600 font-bold'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 font-medium',
            'whitespace-nowrap py-4 px-1 border-b-2 text-md transition-colors',
          ]"
        >
          {{ tab.label }}
        </button>
      </nav>
    </div>

    <!-- Tab Content -->
    <div class="min-h-[400px]">
      <!-- Loading State -->
      <div v-if="loading[activeTab]" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>

      <div v-else>
        <!-- Owned Courses -->
        <div v-if="activeTab === 'owned'">
          <!-- Primary CTA -->
          <div class="flex justify-end mb-6" v-if="coursesData.owned.length > 0">
            <button
              @click="createNewCourse"
              class="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-all shadow-md flex items-center gap-2"
            >
              <Plus class="w-4 h-4" /> Create New Course
            </button>
          </div>

          <div
            v-if="coursesData.owned.length > 0"
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <CourseCard
              v-for="course in coursesData.owned"
              :key="course.id"
              :course="course"
              mode="owned"
            />
          </div>

          <!-- Empty State -->
          <div
            v-else
            class="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300"
          >
            <div
              class="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-gray-400"
            >
              <Plus class="w-8 h-8" />
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">
              You haven't created any courses yet.
            </h3>
            <p class="text-gray-500 mb-6">
              Share your knowledge with the world by creating your first course.
            </p>
            <button
              @click="createNewCourse"
              class="px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-all shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 flex items-center gap-2 mx-auto"
            >
              <Plus class="w-4 h-4" /> Create Your First Course
            </button>
          </div>
        </div>

        <!-- Contributed Courses -->
        <div v-if="activeTab === 'contributed'">
          <div
            v-if="coursesData.contributed.length > 0"
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <CourseCard
              v-for="course in coursesData.contributed"
              :key="course.id"
              :course="course"
              mode="contributed"
            />
          </div>

          <!-- Empty State -->
          <div
            v-else
            class="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300"
          >
            <div
              class="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-gray-400"
            >
              <Plus class="w-8 h-8" />
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">No contributions yet.</h3>
            <p class="text-gray-500 mb-6">
              You haven't been added as a contributor to any courses.
            </p>
          </div>
        </div>

        <!-- Learning Courses -->
        <div v-if="activeTab === 'learning'">
          <div
            v-if="coursesData.learning.length > 0"
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <CourseCard
              v-for="course in coursesData.learning"
              :key="course.id"
              :course="course"
              mode="learning"
            />
          </div>

          <!-- Empty State -->
          <div
            v-else
            class="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300"
          >
            <div
              class="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-gray-400"
            >
              <BookOpen class="w-8 h-8" />
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">
              You're not enrolled in any courses yet.
            </h3>
            <p class="text-gray-500 mb-6">
              Explore our catalog and start learning something new today.
            </p>
            <button
              class="px-5 py-2.5 bg-white text-gray-700 font-medium rounded-lg border border-gray-200 hover:bg-gray-50 hover:text-indigo-600 transition-all shadow-sm active:scale-95 flex items-center gap-2 mx-auto"
            >
              <Compass class="w-4 h-4" /> Browse Courses
            </button>
          </div>
        </div>

        <!-- Pagination -->
        <div
          v-if="coursesData[activeTab].length > 0"
          class="mt-8 flex justify-between items-center bg-white px-4 py-3 sm:px-6 border-t border-gray-200"
        >
          <div class="flex-1 flex justify-between sm:hidden">
            <button
              @click="changePage(-1)"
              :disabled="page[activeTab] === 1"
              class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              @click="changePage(1)"
              :disabled="page[activeTab] >= pagination[activeTab]?.total_page"
              class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p class="text-sm text-gray-700">
                Showing
                <span class="font-medium">{{
                  (page[activeTab] - 1) * pagination[activeTab]?.limit + 1
                }}</span>
                to
                <span class="font-medium">{{
                  Math.min(
                    page[activeTab] * pagination[activeTab]?.limit,
                    pagination[activeTab]?.total,
                  )
                }}</span>
                of
                <span class="font-medium">{{ pagination[activeTab]?.total }}</span>
                results
              </p>
            </div>
            <div>
              <nav
                class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                aria-label="Pagination"
              >
                <button
                  @click="changePage(-1)"
                  :disabled="page[activeTab] === 1"
                  class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span class="sr-only">Previous</span>
                  <svg
                    class="h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </button>
                <button
                  @click="changePage(1)"
                  :disabled="page[activeTab] >= pagination[activeTab]?.total_page"
                  class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span class="sr-only">Next</span>
                  <svg
                    class="h-5 w-5"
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
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .animate-fade-in-up {
    animation: fadeInUp 0.5s ease-out;
  }
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
