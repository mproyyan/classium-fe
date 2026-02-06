<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { courseService } from '../../services/courseService';
import { useAuthStore } from '../../stores/auth';
import { User } from 'lucide-vue-next';

const authStore = useAuthStore();

const route = useRoute();
const router = useRouter();
const courseId = route.params.id;
const course = ref(null);
const userRole = ref('Owner'); // Mock user role for display

const tabs = [
  { name: 'Overview', routeName: 'CourseOverview' },
  { name: 'Modules', routeName: 'CourseModules' },
  { name: 'Discussions', routeName: 'CourseDiscussions' },
  { name: 'Contributors', routeName: 'CourseContributors' },
  { name: 'Learners', routeName: 'CourseLearners' }
];

const loadCourse = async () => {
    try {
        const data = await courseService.getCourseById(courseId);
        course.value = data;
        if (data.role) {
            userRole.value = data.role.charAt(0).toUpperCase() + data.role.slice(1);
        }
    } catch (e) {
        console.error("Failed to load course", e);
    }
};

onMounted(() => {
    loadCourse();
});

const isCurrentTab = (routeName) => {
    // Basic check, might need refinement for nested routes
    return route.name === routeName || (routeName === 'CourseModules' && route.path.includes('/modules'));
};

const navigateToTab = (routeName) => {
    router.push({ name: routeName, params: { id: courseId } });
};

const publishCourse = async () => {
    try {
        const newStatus = course.value.status === 'published' ? 'draft' : 'published'; 
        await courseService.updateCourse(courseId, { status: newStatus });
        loadCourse();
    } catch (e) {
         console.error("Failed to update status", e);
    }
};

</script>

<template>
  <div class="min-h-screen bg-gray-50 font-sans">
    <div v-if="course" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      <!-- Course Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
           <div>
               <h1 class="text-3xl font-semibold text-gray-900 flex items-center gap-3">
                   {{ course.title }}
                   <span :class="[course.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800', 'capitalize']" class="px-2.5 py-0.5 rounded-full text-xs font-medium">
                       {{ course.status }}
                   </span>
               </h1>
               <div class="mt-3 flex items-center gap-3">
                    <div class="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1.5 rounded-full border border-gray-200 shadow-sm">
                        <User class="w-4 h-4 text-gray-500" />
                        <span class="font-medium">{{ authStore.fullName }}</span>
                        <span class="text-gray-300">/</span>
                        <span class="font-semibold text-indigo-600">{{ userRole }}</span>
                    </div>
                    <span v-if="userRole === 'Owner'" class="text-xs text-gray-400">You have full control over this course.</span>
               </div>
           </div>
           <div class="flex items-center gap-3">
               <button class="text-gray-600 hover:text-gray-900 font-medium text-sm">Preview</button>
           </div>
        </div>

        <!-- Tabs -->
        <div class="mt-6 border-b border-gray-200">
            <nav class="-mb-px flex space-x-8" aria-label="Tabs">
                <button 
                    v-for="tab in tabs" 
                    :key="tab.name"
                    @click="navigateToTab(tab.routeName)"
                    :class="[isCurrentTab(tab.routeName) ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300', 'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm']"
                >
                    {{ tab.name }}
                </button>
            </nav>
        </div>
      </div>

      <!-- Content Area -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 min-h-[500px]">
          <router-view @course-updated="loadCourse"></router-view>
      </div>

    </div>
    <div v-else class="flex items-center justify-center min-h-screen">
        <div class="text-gray-500">Loading course...</div>
    </div>

  </div>
</template>
