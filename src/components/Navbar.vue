<script setup>
  import { useAuthStore } from '../stores/auth'
  import { useRouter } from 'vue-router'
  import { LogOut, User, LayoutDashboard, Settings } from 'lucide-vue-next'

  const authStore = useAuthStore()
  const router = useRouter()

  const login = () => {
    authStore.login()
  }

  const logout = () => {
    authStore.logout()
  }

  const navigateTo = (path) => {
    router.push(path)
  }
</script>

<template>
  <nav
    class="fixed top-0 w-full z-50 transition-all duration-300 bg-white/80 backdrop-blur-md border-b border-gray-100"
  >
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <!-- Logo -->
        <div class="flex-shrink-0 flex items-center cursor-pointer" @click="navigateTo('/')">
          <span class="text-2xl font-bold tracking-tight text-gray-900"> Classium </span>
        </div>

        <!-- Desktop Menu -->
        <div class="hidden md:flex space-x-8 items-center">
          <template v-if="authStore.isAuthenticated">
            <button
              @click="navigateTo('/dashboard')"
              class="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-2"
            >
              <LayoutDashboard class="w-4 h-4" />
              Dashboard
            </button>
            <!-- Simple Profile Dropdown Placeholder (In a real app, use a proper headless UI menu) -->
            <div class="relative group">
              <button
                class="flex items-center gap-2 text-sm font-medium text-gray-900 hover:text-indigo-600 transition-colors focus:outline-none"
              >
                <div
                  class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 border border-indigo-200"
                >
                  {{ authStore.firstName ? authStore.firstName.charAt(0) : 'U' }}
                </div>
                <span>{{ authStore.firstName }}</span>
              </button>

              <!-- Dropdown Menu -->
              <div
                class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right"
              >
                <div class="px-4 py-2 border-b border-gray-50">
                  <p class="text-xs text-gray-500">Signed in as</p>
                  <p class="text-sm font-bold text-gray-900 truncate">{{ authStore.fullName }}</p>
                </div>
                <a
                  href="#"
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <User class="w-4 h-4 text-gray-400" /> Profile
                </a>
                <a
                  href="#"
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <Settings class="w-4 h-4 text-gray-400" /> Settings
                </a>
                <div class="border-t border-gray-50 mt-1"></div>
                <button
                  @click="logout"
                  class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut class="w-4 h-4" /> Sign out
                </button>
              </div>
            </div>
          </template>

          <template v-else>
            <a
              href="#features"
              class="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
              >Features</a
            >
            <button
              @click="login"
              class="text-sm font-medium text-gray-900 bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded-full transition-colors border border-gray-200"
            >
              Log in
            </button>
          </template>
        </div>

        <!-- Mobile Menu Button (Placeholder) -->
        <div class="md:hidden flex items-center">
          <button class="text-gray-500 hover:text-gray-900 focus:outline-none">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>
