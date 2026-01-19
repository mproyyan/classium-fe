import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import Home from '../views/Home.vue'; // We need to move App content to Home or keep it structure
import Dashboard from '../views/Dashboard.vue';

// Assumption: The existing landing page content in App.vue will be moved to Home.vue or similar.
// For now, let's assume we will refactor App.vue to use RouterView.

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  
  if (!authStore.isReady) {
    await authStore.initKeycloak();
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
     if (authStore.keycloak) { 
         authStore.login(); 
     } else {
       // if keycloak failed to load, redirect home or error page
       next('/'); 
     }
  } else {
    next();
  }
});

export default router;
