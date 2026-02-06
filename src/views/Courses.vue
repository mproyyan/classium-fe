<script setup>
  import { ref, onMounted, watch } from 'vue'
  import { Search, Filter, ArrowLeft, ArrowRight } from 'lucide-vue-next'
  import CourseCard from '../components/common/CourseCard.vue'
  import { courseService } from '../services/courseService'

  const courses = ref([])
  const categories = ref([])
  const loading = ref(false)

  const filters = ref({
    search: '',
    categoryId: '',
    sortBy: 'popular',
  })

  // Pagination state can be derived from meta or kept simple
  const pagination = ref({
    page: 1,
    limit: 12,
    total: 0,
    total_page: 1,
  })

  // Debounce helper
  let debounceTimeout = null

  const fetchCourses = async (resetPage = false) => {
    if (resetPage) {
      pagination.value.page = 1
    }
    
    loading.value = true
    try {
      const params = {
        page: pagination.value.page,
        limit: pagination.value.limit,
        status: 'published',
        sortBy: filters.value.sortBy,
      }

      if (filters.value.search) {
        params.search = filters.value.search
      }
      if (filters.value.categoryId) {
        params.categoryId = filters.value.categoryId
      }

      const response = await courseService.getCourses(params)
      courses.value = response.data || []
      
      if (response.meta) {
        pagination.value = {
            ...pagination.value,
            total: response.meta.total,
            total_page: response.meta.total_page,
            page: response.meta.page // sync backend page
        }
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    } finally {
      loading.value = false
    }
  }

  const fetchCategories = async () => {
    try {
      const data = await courseService.getCategories()
      categories.value = data || []
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }

  const changePage = (newPage) => {
    if (newPage > 0 && newPage <= pagination.value.total_page) {
      pagination.value.page = newPage
      fetchCourses()
    }
  }

  onMounted(() => {
    fetchCategories()
    fetchCourses()
  })

  // Watchers
  watch(
    () => filters.value.search,
    () => {
      if (debounceTimeout) clearTimeout(debounceTimeout)
      debounceTimeout = setTimeout(() => {
        fetchCourses(true)
      }, 1000)
    }
  )

  watch(
      [() => filters.value.categoryId, () => filters.value.sortBy],
      () => {
          fetchCourses(true)
      }
  )
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 tracking-tight">Browse Courses</h1>
      <p class="text-gray-500 mt-2 text-lg">Discover courses created by the community</p>
    </div>

    <!-- Search & Filter Bar -->
    <div
      class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-8 flex flex-col md:flex-row gap-4 justify-between items-center"
    >
      <div class="relative w-full md:w-1/2 lg:w-1/3">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search courses by title or topic..."
          class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm outline-none"
        />
      </div>

      <div class="flex gap-3 w-full md:w-auto">
        <div class="relative">
          <select
            v-model="filters.categoryId"
            class="appearance-none pl-4 pr-10 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none cursor-pointer"
          >
            <option value="">All Categories</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
          <Filter
            class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
          />
        </div>

        <div class="relative">
          <select
            v-model="filters.sortBy"
            class="appearance-none pl-4 pr-10 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none cursor-pointer"
          >
            <option value="popular">Popular</option>
            <option value="newest">Newest</option>
          </select>
          <div
            class="absolute right-3 top-1/2 -translate-y-1/2 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-[5px] border-t-gray-400 pointer-events-none"
          ></div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>

    <div v-else>
      <!-- Course Grid -->
      <div
        v-if="courses.length > 0"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <CourseCard
          v-for="course in courses"
          :key="course.id"
          :course="course"
          mode="browse"
        />
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-20">
        <p class="text-gray-500 text-lg">No courses found. Try adjusting your filters.</p>
      </div>

      <!-- Pagination -->
      <div
        v-if="courses.length > 0 && pagination.total_page > 1"
        class="mt-12 flex items-center justify-center gap-2"
      >
        <button
          @click="changePage(pagination.page - 1)"
          :disabled="pagination.page === 1"
          class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowLeft class="w-4 h-4" />
        </button>
        
        <!-- Simply showing current page / total pages for now to be safe, easier to implement -->
        <span class="text-gray-700 font-medium px-4">
            Page {{ pagination.page }} of {{ pagination.total_page }}
        </span>

        <button
          @click="changePage(pagination.page + 1)"
          :disabled="pagination.page >= pagination.total_page"
          class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowRight class="w-4 h-4" />
        </button>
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
