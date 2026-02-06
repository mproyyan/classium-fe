<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { mockActivities } from '../mocks/activities';
import { courseService } from '../services/courseService';
import CourseCard from '../components/common/CourseCard.vue';
import ActivityItem from '../components/dashboard/ActivityItem.vue';
import { Plus, Compass, Clock } from 'lucide-vue-next';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

const courses = ref([]);
const activities = ref(mockActivities);
const isLoading = ref(true);

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
});

const getCourseMode = (role) => {
  if (!role) return 'browse';
  const r = role.toLowerCase();
  if (r === 'owner') return 'owned';
  if (r === 'contributor') return 'contributed';
  return 'learning'; // Default for Learner or others
};

const fetchCourses = async () => {
    try {
        isLoading.value = true;
        const response = await courseService.getUserCourses();
        courses.value = response.data || [];
    } catch (error) {
        console.error("Error fetching courses", error);
    } finally {
        isLoading.value = false;
    }
}

onMounted(() => {
    fetchCourses();
})

const createNewCourse = async () => {
    // Ideally open a modal for title, but for now create a default one and redirect
    try {
        const newCourseKey = await courseService.createCourse({
            title: 'New Course',
            description: 'New course description'
        });
        // The spec says response is { course_id: uuid }, but usually accessing id directly might be needed
        // Let's assume the backend returns the object as specified in the yaml
        // checking yaml:
        // responses:
        //   '201':
        //     content:
        //       application/json:
        //         schema:
        //           properties:
        //             course_id: uuid
        
        if (newCourseKey && newCourseKey.course_id) {
             router.push(`/courses/${newCourseKey.course_id}/manage`);
        }
    } catch (e) {
        console.error("Failed to create course", e);
    }
};
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 tracking-tight">
          {{ greeting }}, {{ authStore.firstName }}
        </h1>
        <p class="text-gray-500 mt-2 text-lg">
          Ready to continue where you left off?
        </p>
      </div>
      
      <div class="flex gap-3">
        <router-link v-if="authStore.isAdmin" to="/admin" class="px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg flex items-center gap-2">
          <span class="mr-1">🛡️</span>
          Admin Dashboard
        </router-link>
        <router-link to="/courses" class="px-5 py-2.5 bg-white text-gray-700 font-medium rounded-lg border border-gray-200 hover:bg-gray-50 hover:text-gray-900 hover:border-gray-300 transition-all shadow-sm active:scale-95 flex items-center gap-2">
          <Compass class="w-4 h-4" />
          Browse Courses
        </router-link>
        <button @click="createNewCourse" class="px-5 py-2.5 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95 flex items-center gap-2">
          <Plus class="w-4 h-4" />
          Create Course
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <!-- Main Content: My Courses -->
      <div class="lg:col-span-8 space-y-8">
        <section>
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-bold text-gray-900 flex items-center gap-2">
              My Courses
              <span class="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{{ courses.length }}</span>
            </h2>
            <router-link to="/my-courses" class="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline">View All</router-link>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CourseCard 
              v-for="course in courses" 
              :key="course.id" 
              :course="course"
              :mode="getCourseMode(course.role)"
            />
            <!-- Dashed Placeholder for New Course -->
            <button @click="createNewCourse" class="group border-2 border-dashed border-gray-200 rounded-xl min-h-[300px] flex flex-col items-center justify-center p-6 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all duration-300">
               <div class="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-white group-hover:text-indigo-600 group-hover:scale-110 shadow-sm transition-all mb-4">
                 <Plus class="w-6 h-6" />
               </div>
               <span class="text-gray-900 font-medium group-hover:text-indigo-700">Join or Create a Course</span>
               <span class="text-sm text-gray-400 mt-1 max-w-[200px] text-center">Start a new learning journey today</span>
            </button>
          </div>
        </section>
      </div>

      <!-- Sidebar: Activities & Quick Actions -->
      <div class="lg:col-span-4 space-y-8">
        <!-- Recent Activities -->
        <section class="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h2 class="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Clock class="w-5 h-5 text-gray-400" />
            Recent Activity
          </h2>
          <div class="space-y-2">
            <ActivityItem 
              v-for="activity in activities" 
              :key="activity.id" 
              :activity="activity" 
            />
          </div>
        </section>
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
