import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Home from '../views/Home.vue'
import Dashboard from '../views/Dashboard.vue'
import Courses from '../views/Courses.vue'
import MyCourses from '../views/MyCourses.vue'

// Assumption: The existing landing page content in App.vue will be moved to Home.vue or similar.
// For now, let's assume we will refactor App.vue to use RouterView.

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true },
  },
  {
    path: '/courses',
    name: 'Courses',
    component: Courses,
    meta: { requiresAuth: true },
  },
  {
    path: '/my-courses',
    name: 'MyCourses',
    component: MyCourses,
    meta: { requiresAuth: true },
  },
  {
    path: '/courses/:id',
    name: 'CourseDetail',
    component: () => import('../views/CourseDetail.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/courses/:courseId/modules/:moduleId',
    name: 'ModuleDetail',
    component: () => import('../views/ModuleDetail.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/courses/:courseId/modules/:moduleId/chapters/:chapterId',
    name: 'ChapterDetail',
    component: () => import('../views/ChapterDetail.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/courses/:id/manage',
    component: () => import('../views/course-manage/CourseManageLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'CourseOverview',
        component: () => import('../views/course-manage/CourseOverview.vue'),
      },
      {
        path: 'modules',
        name: 'CourseModules',
        component: () => import('../views/course-manage/CourseModules.vue'),
      },
      {
        path: 'discussions',
        name: 'CourseDiscussions',
        component: () => import('../views/course-manage/CourseDiscussions.vue'),
      },
      {
        path: 'contributors',
        name: 'CourseContributors',
        component: () => import('../views/course-manage/CourseContributors.vue'),
      },
      {
        path: 'learners',
        name: 'CourseLearners',
        component: () => import('../views/course-manage/CourseLearners.vue'),
      },
      {
        path: 'modules/:moduleId',
        name: 'ModuleManage',
        component: () => import('../views/course-manage/ModuleManage.vue'),
      },
      {
        path: 'modules/:moduleId/chapters/:chapterId/edit',
        name: 'ChapterEdit',
        component: () => import('../views/course-manage/ChapterEdit.vue'),
      },
    ],
  },
  {
    path: '/admin',
    component: () => import('../layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        name: 'AdminHome',
        component: () => import('../views/admin/AdminHome.vue'),
      },
      {
        path: 'roles',
        name: 'AdminRoles',
        component: () => import('../views/admin/AdminRoles.vue'),
      },
      {
        path: 'roles/:id',
        name: 'AdminRoleDetail',
        component: () => import('../views/admin/AdminRoleDetail.vue'),
      },
      {
        path: 'categories',
        name: 'AdminCategories',
        component: () => import('../views/admin/AdminCategories.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  if (!authStore.isReady) {
    await authStore.initKeycloak()
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    if (authStore.keycloak) {
      authStore.login()
    } else {
      // if keycloak failed to load, redirect home or error page
      next('/')
    }
  } else if (to.meta.requiresAdmin && !authStore.isAdmin) {
    // If user is authenticated but not admin, redirect to dashboard or 403
    next('/dashboard')
  } else {
    next()
  }
})

export default router
