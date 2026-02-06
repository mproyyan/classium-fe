<script setup>
  const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="bg-white border-t border-gray-100 py-12">
    <div
      class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center"
    >
      <div class="mb-4 md:mb-0">
        <span class="text-xl font-bold text-gray-900">Classium</span>
        <p class="text-gray-500 text-sm mt-1">© {{ currentYear }} Classium. All rights reserved.</p>
      </div>

      <div class="flex space-x-6">
        <a href="#" class="text-gray-400 hover:text-gray-900 transition-colors">Privacy Policy</a>
        <a href="#" class="text-gray-400 hover:text-gray-900 transition-colors">Terms of Service</a>
        <a href="#" class="text-gray-400 hover:text-gray-900 transition-colors">Twitter</a>
      </div>
    </div>
  </footer>
</template>
