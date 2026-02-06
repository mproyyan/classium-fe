<script setup>
  import { BookOpen, MessageSquare, Users, Clock } from 'lucide-vue-next'
  import { computed } from 'vue'

  const props = defineProps({
    activity: {
      type: Object,
      required: true,
    },
  })

  const icons = {
    content: BookOpen,
    discussion: MessageSquare,
    collab: Users,
  }

  const Icon = computed(() => icons[props.activity.type] || Clock)
</script>

<template>
  <div
    class="flex gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200 cursor-pointer group"
  >
    <div class="flex-shrink-0 mt-0.5">
      <div
        class="w-10 h-10 rounded-full bg-white flex items-center justify-center text-indigo-600 shadow-sm border border-gray-100 group-hover:scale-110 transition-transform"
      >
        <component :is="Icon" class="w-5 h-5" />
      </div>
    </div>
    <div class="flex-1 min-w-0">
      <p class="text-sm font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">
        {{ activity.text }}
      </p>
      <p class="text-xs text-gray-500 mt-1">
        {{ activity.time }}
      </p>
    </div>
  </div>
</template>
