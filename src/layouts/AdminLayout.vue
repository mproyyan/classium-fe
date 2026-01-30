<template>
  <div class="flex h-screen bg-gray-50">
    <!-- Sidebar -->
    <aside class="w-64 bg-white shadow-md flex-shrink-0">
      <div class="p-6 border-b border-gray-100">
        <h1 class="text-xl font-bold text-gray-800">Admin Panel</h1>
      </div>
      <nav class="p-4 space-y-1">
        <router-link 
          to="/admin" 
          class="flex items-center px-4 py-3 text-gray-600 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
          exact-active-class="bg-indigo-50 text-indigo-600 font-medium"
        >
          <span class="mr-3">🏠</span>
          Home
        </router-link>
        <router-link 
          to="/admin/roles" 
          class="flex items-center px-4 py-3 text-gray-600 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
          active-class="bg-indigo-50 text-indigo-600 font-medium"
        >
          <span class="mr-3">🛡️</span>
          Roles
        </router-link>
        <router-link 
          to="/admin/categories" 
          class="flex items-center px-4 py-3 text-gray-600 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
          active-class="bg-indigo-50 text-indigo-600 font-medium"
        >
          <span class="mr-3">📂</span>
          Categories
        </router-link>
      </nav>
      <div class="absolute bottom-0 w-64 p-4 border-t border-gray-100">
          <router-link to="/dashboard" class="flex items-center px-4 py-3 text-sm text-gray-500 hover:text-gray-700">
              <span class="mr-2">←</span> Back to Main Site
          </router-link>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 overflow-y-auto">
      <header class="bg-white shadow-sm p-4 flex justify-between items-center px-8">
          <div class="font-medium text-gray-500">
             <!-- Breadcrumbs or Title could go here -->
          </div>
          <div class="flex items-center space-x-4">
               <span v-if="authStore.userProfile" class="text-sm font-medium text-gray-700">
                  {{ authStore.fullName }}
               </span>
          </div>
      </header>
      <div class="p-8">
        <router-view></router-view>
      </div>
    </main>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth';
const authStore = useAuthStore();
</script>
