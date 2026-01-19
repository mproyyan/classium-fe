<script setup>
import { useAuthStore } from './stores/auth';
import Navbar from './components/Navbar.vue';

const authStore = useAuthStore();
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <Navbar />
    <main class="pt-16">
      <RouterView />
    </main>
  </div>
</template>
