<script setup>
  import { ref } from 'vue'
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

  // Dummy Data
  const ownedCourses = ref([
    {
      id: 'o1',
      title: 'Vue 3 Masterclass',
      description: 'The complete guide to Vue 3, including Router, Vuex, and Composition API.',
      thumbnail:
        'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2670&auto=format&fit=crop',
      role: 'Owner',
      modulesCount: 8,
      chaptersCount: 42,
      contributorsCount: 2,
    },
  ])

  const contributedCourses = ref([
    {
      id: 'c1',
      title: 'Open Source 101',
      description: 'A community driven course on how to contribute to open source projects.',
      thumbnail:
        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2670&auto=format&fit=crop',
      role: 'Contributor',
      modulesCount: 5,
      chaptersCount: 15,
      lastContribution: '2 days ago',
    },
  ])

  const learningCourses = ref([
    {
      id: 'l1',
      title: 'Advanced JavaScript',
      description: 'Deep dive into JS concepts like closures, promises, and async/await.',
      thumbnail:
        'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?q=80&w=2670&auto=format&fit=crop',
      role: 'Learner',
      progress: 75,
    },
    {
      id: 'l2',
      title: 'UI/UX Design Principles',
      description: 'Learn the fundamental principles of great UI and UX design.',
      thumbnail:
        'https://images.unsplash.com/photo-1586717791821-3f44a5638d48?q=80&w=2670&auto=format&fit=crop',
      role: 'Learner',
      progress: 12,
    },
  ])

  // Helper to easily switch empty state for testing
  // const ownedCourses = ref([]);
  // const contributedCourses = ref([]);
  // const learningCourses = ref([]);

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
      <!-- Owned Courses -->
      <div v-if="activeTab === 'owned'">
        <!-- Primary CTA -->
        <div class="flex justify-end mb-6" v-if="ownedCourses.length > 0">
          <button
            @click="createNewCourse"
            class="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-all shadow-md flex items-center gap-2"
          >
            <Plus class="w-4 h-4" /> Create New Course
          </button>
        </div>

        <div
          v-if="ownedCourses.length > 0"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <CourseCard
            v-for="course in ownedCourses"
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
          <h3 class="text-lg font-bold text-gray-900 mb-2">You haven't created any courses yet.</h3>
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
          v-if="contributedCourses.length > 0"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <CourseCard
            v-for="course in contributedCourses"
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
          <p class="text-gray-500 mb-6">You haven't been added as a contributor to any courses.</p>
        </div>
      </div>

      <!-- Learning Courses -->
      <div v-if="activeTab === 'learning'">
        <div
          v-if="learningCourses.length > 0"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <CourseCard
            v-for="course in learningCourses"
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
