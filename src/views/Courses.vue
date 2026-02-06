<script setup>
  import { ref } from 'vue'
  import { Search, Filter, ArrowLeft, ArrowRight } from 'lucide-vue-next'
  import CourseCard from '../components/common/CourseCard.vue'

  // Dummy data for browse
  const browseCourses = ref([
    {
      id: 'b1',
      title: 'Complete Web Design Bootcamp',
      description: 'Learn Web Design from scratch. Master HTML, CSS, Responsive Design and more.',
      thumbnail:
        'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2564&auto=format&fit=crop',
      role: null,
      creator: { name: 'Sarah Smith' },
      modulesCount: 12,
      chaptersCount: 48,
      category: 'Design',
      isJoined: false,
    },
    {
      id: 'b2',
      title: 'Python for Data Science',
      description: 'Master Python and its libraries for Data Science and Machine Learning.',
      thumbnail:
        'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?q=80&w=2832&auto=format&fit=crop',
      role: null,
      creator: { name: 'John Doe' },
      modulesCount: 8,
      chaptersCount: 32,
      category: 'Data Science',
      isJoined: true,
    },
    {
      id: 'b3',
      title: 'Modern React with Redux',
      description: 'Master React and Redux with React Router, Webpack, and Create-React-App.',
      thumbnail:
        'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=2670&auto=format&fit=crop',
      role: null,
      creator: { name: 'Jane Wilson' },
      modulesCount: 15,
      chaptersCount: 60,
      category: 'Development',
      isJoined: false,
    },
    {
      id: 'b4',
      title: 'Digital Marketing Mastery',
      description: 'Become a Digital Marketing expert. SEO, Social Media, Email Marketing.',
      thumbnail:
        'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?q=80&w=2674&auto=format&fit=crop',
      role: null,
      creator: { name: 'Marketing Pro' },
      modulesCount: 6,
      chaptersCount: 24,
      category: 'Marketing',
      isJoined: false,
    },
    {
      id: 'b5',
      title: 'Kubernetes for Beginners',
      description: 'Learn Kubernetes from scratch. Deploy and manage containerized applications.',
      thumbnail:
        'https://images.unsplash.com/photo-1667372393119-38c31024328b?q=80&w=2670&auto=format&fit=crop',
      role: null,
      creator: { name: 'DevOps Guy' },
      modulesCount: 5,
      chaptersCount: 20,
      category: 'DevOps',
      isJoined: false,
    },
  ])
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
          type="text"
          placeholder="Search courses by title or topic..."
          class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm outline-none"
        />
      </div>

      <div class="flex gap-3 w-full md:w-auto">
        <div class="relative">
          <select
            class="appearance-none pl-4 pr-10 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none cursor-pointer"
          >
            <option value="">All Categories</option>
            <option value="dev">Development</option>
            <option value="design">Design</option>
            <option value="business">Business</option>
          </select>
          <Filter
            class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
          />
        </div>

        <div class="relative">
          <select
            class="appearance-none pl-4 pr-10 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none cursor-pointer"
          >
            <option value="latest">Latest</option>
            <option value="popular">Popular</option>
          </select>
          <div
            class="absolute right-3 top-1/2 -translate-y-1/2 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-[5px] border-t-gray-400 pointer-events-none"
          ></div>
        </div>
      </div>
    </div>

    <!-- Course Grid -->
    <div
      v-if="browseCourses.length > 0"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      <CourseCard v-for="course in browseCourses" :key="course.id" :course="course" mode="browse" />
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-20">
      <p class="text-gray-500 text-lg">No courses found. Try adjusting your filters.</p>
    </div>

    <!-- Pagination -->
    <div class="mt-12 flex items-center justify-center gap-2">
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 transition-colors"
      >
        <ArrowLeft class="w-4 h-4" />
      </button>
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg bg-indigo-600 text-white font-medium shadow-sm"
      >
        1
      </button>
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium transition-colors"
      >
        2
      </button>
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium transition-colors"
      >
        3
      </button>
      <span class="text-gray-400 px-1">...</span>
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
      >
        <ArrowRight class="w-4 h-4" />
      </button>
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
