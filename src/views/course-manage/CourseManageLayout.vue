<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mockCourseService } from '../../services/mockCourseService';

const route = useRoute();
const router = useRouter();
const courseId = route.params.id;
const course = ref(null);

const tabs = [
  { name: 'Overview', routeName: 'CourseOverview' },
  { name: 'Modules', routeName: 'CourseModules' },
  // Contributors and Settings can be placeholders for now or link to Overview if not implemented
  { name: 'Contributors', routeName: 'CourseOverview' }, 
  { name: 'Settings', routeName: 'CourseOverview' }
];

const loadCourse = async () => {
    course.value = await mockCourseService.getCourse(courseId);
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
    if(course.value.status === 'Draft') {
        await mockCourseService.updateCourse(courseId, { status: 'Published' });
    } else {
        await mockCourseService.updateCourse(courseId, { status: 'Draft' });
    }
    loadCourse();
};

</script>

<template>
  <div class="min-h-screen bg-gray-50 font-sans">
    <!-- Top Navbar Placeholder (assuming App has one, but this is specific context) -->
    <!-- We can rely on the App's sidebar/navbar if it exists, or build a simple one. 
         For this specific task "Course Management Workspace", let's make it look like a contained workspace. -->

    <div v-if="course" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      <!-- Course Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
           <div>
               <h1 class="text-3xl font-semibold text-gray-900 flex items-center gap-3">
                   {{ course.title }}
                   <span :class="course.status === 'Published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'" class="px-2.5 py-0.5 rounded-full text-xs font-medium">
                       {{ course.status }}
                   </span>
               </h1>
               <p class="mt-1 text-sm text-gray-500">Manage your course content and settings.</p>
           </div>
           <div class="flex items-center gap-3">
               <button class="text-gray-600 hover:text-gray-900 font-medium text-sm">Preview</button>
               <button @click="publishCourse" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                   {{ course.status === 'Published' ? 'Unpublish' : 'Publish' }}
               </button>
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
          <router-view></router-view>
      </div>

    </div>
    <div v-else class="flex items-center justify-center min-h-screen">
        <div class="text-gray-500">Loading course...</div>
    </div>

  </div>
</template>
