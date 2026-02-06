<script setup>
  import { ref, onMounted, computed, watch } from 'vue'
  import { mockDiscussionService } from '../services/mockDiscussionService'
  import { useAuthStore } from '../stores/auth'

  const props = defineProps({
    chapterId: {
      type: String,
      required: true,
    },
    moduleId: {
      type: String,
      required: true,
    },
    courseId: {
      type: String,
      required: true,
    },
    chapterTitle: {
      type: String,
      default: '',
    },
  })

  const authStore = useAuthStore()
  const discussions = ref([])
  const isLoading = ref(true)
  const newMessage = ref('')
  const replyContent = ref({}) // Map of messageId -> reply text
  const showReplyInput = ref({}) // Map of messageId -> boolean

  // Current User Info (Mock)
  // In real app, get from auth store
  const currentUser = computed(() => ({
    id: authStore.user?.id || 'u1',
    name: authStore.user?.name || 'Alexander G.',
    avatar: authStore.user?.avatar || 'https://placehold.co/100?text=AG',
    role: authStore.user?.role || 'Owner', // Default to Owner for demo to show menus
  }))

  const loadDiscussions = async () => {
    isLoading.value = true
    discussions.value = await mockDiscussionService.getChapterDiscussions(props.chapterId)
    isLoading.value = false
  }

  onMounted(() => {
    loadDiscussions()
  })

  watch(
    () => props.chapterId,
    () => {
      loadDiscussions()
    },
  )

  const postMessage = async () => {
    if (!newMessage.value.trim()) return

    const messageData = {
      userId: currentUser.value.id,
      userName: currentUser.value.name,
      userAvatar: currentUser.value.avatar,
      userRole: currentUser.value.role,
      content: newMessage.value,
    }

    await mockDiscussionService.createDiscussion(
      props.chapterId,
      { moduleId: props.moduleId, courseId: props.courseId },
      messageData,
    )
    newMessage.value = ''
    loadDiscussions()
  }

  const toggleReply = (messageId) => {
    showReplyInput.value[messageId] = !showReplyInput.value[messageId]
    if (!showReplyInput.value[messageId]) {
      replyContent.value[messageId] = ''
    }
  }

  const sendReply = async (discussionId, messageId) => {
    const content = replyContent.value[messageId]
    if (!content?.trim()) return

    const replyData = {
      userId: currentUser.value.id,
      userName: currentUser.value.name,
      userAvatar: currentUser.value.avatar,
      userRole: currentUser.value.role,
      content: content,
    }

    await mockDiscussionService.replyToMessage(discussionId, messageId, replyData)

    // Cleanup
    replyContent.value[messageId] = ''
    showReplyInput.value[messageId] = false
    showReplyInput.value[messageId] = false
    loadDiscussions()
  }

  const activeMenu = ref(null)
  const editingId = ref(null)
  const editContent = ref('')

  // Close menu when clicking outside - simplified for now, just toggle
  const toggleMenu = (id) => {
    if (activeMenu.value === id) {
      activeMenu.value = null
    } else {
      activeMenu.value = id
    }
  }

  const startEdit = (id, content) => {
    editingId.value = id
    editContent.value = content
    activeMenu.value = null
  }

  const cancelEdit = () => {
    editingId.value = null
    editContent.value = ''
  }

  const saveEdit = async (discussionId, messageId) => {
    if (!editContent.value.trim()) return

    // Check if it's discussion root or message
    // In mock service we have updateDiscussion and updateMessage.
    // Simplifying logic: try updateMessage first as it handles both in our mock if we pass discussionId
    await mockDiscussionService.updateMessage(discussionId, messageId, editContent.value)
    editingId.value = null
    editContent.value = ''
    loadDiscussions()
  }

  const deleteMessage = async (discussionId, messageId) => {
    if (confirm('Are you sure you want to delete this message?')) {
      await mockDiscussionService.deleteMessage(discussionId, messageId)
      loadDiscussions()
    }
  }

  const deleteDiscussion = async (discussionId) => {
    if (confirm('Are you sure you want to delete this discussion thread? This cannot be undone.')) {
      await mockDiscussionService.deleteDiscussion(discussionId)
      loadDiscussions()
    }
  }

  const togglePin = async (discussion) => {
    await mockDiscussionService.togglePin(discussion.id)
    activeMenu.value = null
    loadDiscussions()
  }

  const toggleStatus = async (discussion) => {
    await mockDiscussionService.toggleStatus(discussion.id)
    activeMenu.value = null
    loadDiscussions()
  }

  const formatDate = (isoString) => {
    const date = new Date(isoString)
    if (isNaN(date)) return 'Just now'

    // Simple relative time
    const diff = (new Date() - date) / 1000 // seconds
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    // Date with time (Requested: jam dan menit)
    return (
      date.toLocaleDateString() +
      ' ' +
      date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    )
  }

  const toggleMessagePin = async (discussionId, message) => {
    await mockDiscussionService.toggleMessagePin(discussionId, message.id)
    activeMenu.value = null
    loadDiscussions()
  }

  const vClickOutside = {
    mounted(el, binding) {
      el.clickOutsideEvent = function (event) {
        // Check if click was outside the element and its children
        if (
          !(el === event.target || el.contains(event.target)) &&
          // Also check if click was on the trigger button (which needs to be identified somehow, or we just rely on bubbling order if not careful)
          // Actually easier: just don't close if clicking purely inside.
          // The issue is clicking the *button* that opens it might trigger this if not careful.
          // But usually the button *toggles* it. If it's open, clicking button toggles (closes).
          // If we click outside, we want to close.
          // We'll ignore clicks on the button if we can, but simplest is:
          true
        ) {
          // Check if the click target is the button that opened this specific menu?
          // Let's keep it simple: if click is outside dropdown, call binding.
          // NOTE: The toggle button itself might trigger this.
          // If I click the toggle button, `toggleMenu` runs. If `clickOutside` also runs, they might race.
          // `toggleMenu` toggles. `clickOutside` sets to null.
          // We should stopPropagation on the toggle button or check here.
          // Let's assume the user handles toggle buttons carefully or we add a stop modifier to buttons.
          binding.value(event)
        }
      }
      document.addEventListener('click', el.clickOutsideEvent)
    },
    unmounted(el) {
      document.removeEventListener('click', el.clickOutsideEvent)
    },
  }
</script>

<template>
  <div class="mt-8">
    <!-- Header -->
    <div class="mb-6">
      <h2 class="text-xl font-bold text-gray-900">Discussion</h2>
      <p class="text-sm text-gray-500">
        Discuss <span class="font-semibold">{{ chapterTitle }}</span> with other participants.
      </p>
    </div>

    <!-- Composer -->
    <div class="bg-gray-50 p-4 rounded-lg mb-8 border border-gray-200">
      <div class="flex gap-4">
        <img
          :src="currentUser.avatar"
          alt="Avatar"
          class="h-10 w-10 rounded-full border border-gray-300"
        />
        <div class="flex-1">
          <textarea
            v-model="newMessage"
            rows="3"
            placeholder="Ask a question or share your thoughts about this chapter..."
            class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3 border"
          ></textarea>
          <div class="mt-3 flex justify-end">
            <button
              @click="postMessage"
              :disabled="!newMessage.trim()"
              :class="[
                'inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500',
                newMessage.trim()
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-gray-400 cursor-not-allowed',
              ]"
            >
              Post Message
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Discussions List -->
    <div v-if="isLoading" class="text-center py-8 text-gray-500">Loading discussions...</div>

    <div v-else-if="discussions.length > 0" class="space-y-6">
      <div
        v-for="discussion in discussions"
        :key="discussion.id"
        class="border-b border-gray-100 pb-6 last:border-0"
      >
        <!-- Thread Starter (First Message) -->
        <div v-if="discussion.messages.length > 0">
          <div class="flex gap-4">
            <img
              :src="discussion.messages[0].userAvatar"
              class="h-10 w-10 rounded-full border border-gray-200"
              :alt="discussion.messages[0].userName"
            />
            <div class="flex-1">
              <!-- Meta -->
              <div class="flex items-center gap-2 mb-1">
                <span class="text-sm font-semibold text-gray-900">{{
                  discussion.messages[0].userName
                }}</span>
                <span
                  v-if="discussion.messages[0].userRole !== 'Learner'"
                  class="px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                  >{{ discussion.messages[0].userRole }}</span
                >
                <span class="text-xs text-gray-500">{{
                  formatDate(discussion.messages[0].created_at)
                }}</span>
                <span
                  v-if="discussion.pinned"
                  class="ml-auto text-xs font-medium text-amber-600 flex items-center gap-1"
                >
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                  </svg>
                  Pinned
                </span>
                <span
                  v-if="discussion.status === 'Closed'"
                  class="ml-2 text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full flex items-center gap-1"
                >
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fill-rule="evenodd"
                      d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                      clip-rule="evenodd"
                    />
                  </svg>
                  Closed
                </span>

                <!-- Three-dot Menu for Discussion -->
                <div
                  class="relative ml-auto"
                  v-if="discussion.creator_id === currentUser.id || currentUser.role === 'Owner'"
                >
                  <button
                    @click.stop="toggleMenu(discussion.messages[0].id)"
                    class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200"
                  >
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"
                      />
                    </svg>
                  </button>
                  <!-- Dropdown -->
                  <div
                    v-if="activeMenu === discussion.messages[0].id"
                    class="absolute right-0 mt-1 w-40 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200"
                    v-click-outside="() => (activeMenu = null)"
                  >
                    <button
                      @click="startEdit(discussion.messages[0].id, discussion.messages[0].content)"
                      class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                    >
                      Update
                    </button>
                    <button
                      @click="togglePin(discussion)"
                      class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                    >
                      {{ discussion.pinned ? 'Unpin' : 'Pin' }}
                    </button>
                    <button
                      @click="toggleStatus(discussion)"
                      class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                    >
                      {{ discussion.status === 'Closed' ? 'Open' : 'Close' }}
                    </button>
                    <div class="border-t border-gray-100 my-1"></div>
                    <button
                      @click="deleteDiscussion(discussion.id)"
                      class="block w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              <!-- Content -->
              <div v-if="editingId === discussion.messages[0].id">
                <textarea
                  v-model="editContent"
                  rows="3"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                ></textarea>
                <div class="mt-2 flex justify-end gap-2">
                  <button @click="cancelEdit" class="text-xs text-gray-500 hover:text-gray-700">
                    Cancel
                  </button>
                  <button
                    @click="saveEdit(discussion.id, discussion.messages[0].id)"
                    class="px-3 py-1 bg-indigo-600 text-white rounded text-xs"
                  >
                    Save
                  </button>
                </div>
              </div>
              <div v-else class="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                {{ discussion.messages[0].content }}
              </div>

              <!-- Actions -->
              <div class="mt-2 flex items-center gap-4">
                <button
                  v-if="discussion.status !== 'Closed'"
                  @click="toggleReply(discussion.messages[0].id)"
                  class="text-xs font-medium text-gray-500 hover:text-indigo-600 flex items-center gap-1"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                    />
                  </svg>
                  Reply
                </button>
              </div>

              <!-- Reply Input -->
              <div v-if="showReplyInput[discussion.messages[0].id]" class="mt-4 flex gap-3">
                <div class="flex-1">
                  <textarea
                    v-model="replyContent[discussion.messages[0].id]"
                    rows="2"
                    class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 text-xs border"
                    placeholder="Write a reply..."
                  ></textarea>
                  <div class="mt-2 flex justify-end gap-2">
                    <button
                      @click="toggleReply(discussion.messages[0].id)"
                      class="px-2 py-1 text-xs text-gray-500 hover:text-gray-700"
                    >
                      Cancel
                    </button>
                    <button
                      @click="sendReply(discussion.id, discussion.messages[0].id)"
                      class="px-3 py-1 bg-indigo-600 text-white rounded text-xs font-medium hover:bg-indigo-700"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              </div>

              <!-- Replies -->
              <div
                v-if="discussion.messages[0].replies && discussion.messages[0].replies.length > 0"
                class="mt-4 space-y-4 border-l-2 border-gray-100 pl-4"
              >
                <div
                  v-for="reply in discussion.messages[0].replies"
                  :key="reply.id"
                  class="flex gap-3"
                >
                  <img
                    :src="reply.userAvatar"
                    class="h-8 w-8 rounded-full border border-gray-200"
                    :alt="reply.userName"
                  />
                  <div class="flex-1 bg-gray-50 rounded-lg p-3 group relative">
                    <div class="flex items-center gap-2 mb-1">
                      <span class="text-sm font-semibold text-gray-900">{{ reply.userName }}</span>
                      <span
                        v-if="reply.userRole !== 'Learner'"
                        class="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-800"
                        >{{ reply.userRole }}</span
                      >
                      <span class="text-xs text-gray-500">{{ formatDate(reply.created_at) }}</span>

                      <!-- Three-dot Menu for Reply -->
                      <div
                        class="relative ml-auto"
                        v-if="reply.user_id === currentUser.id || currentUser.role === 'Owner'"
                      >
                        <button
                          @click.stop="toggleMenu(reply.id)"
                          class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200"
                        >
                          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"
                            />
                          </svg>
                        </button>
                        <!-- Dropdown -->
                        <div
                          v-if="activeMenu === reply.id"
                          class="absolute right-0 mt-1 w-32 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200"
                          v-click-outside="() => (activeMenu = null)"
                        >
                          <button
                            @click="startEdit(reply.id, reply.content)"
                            class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                          >
                            Update
                          </button>
                          <button
                            @click="toggleMessagePin(discussion.id, reply)"
                            class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                          >
                            {{ reply.pinned ? 'Unpin' : 'Pin' }}
                          </button>
                          <button
                            @click="deleteMessage(discussion.id, reply.id)"
                            class="block w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>

                    <!-- Content or Edit Mode -->
                    <div v-if="editingId === reply.id">
                      <textarea
                        v-model="editContent"
                        rows="2"
                        class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-xs p-2 border"
                      ></textarea>
                      <div class="mt-2 flex justify-end gap-2">
                        <button
                          @click="cancelEdit"
                          class="text-xs text-gray-500 hover:text-gray-700"
                        >
                          Cancel
                        </button>
                        <button
                          @click="saveEdit(discussion.id, reply.id)"
                          class="px-2 py-1 bg-indigo-600 text-white rounded text-xs"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                    <div v-else class="text-gray-700 text-sm">{{ reply.content }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
      <svg
        class="mx-auto h-12 w-12 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1"
          d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
        />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">No discussions yet</h3>
      <p class="mt-1 text-sm text-gray-500">
        Be the first to start a conversation about this chapter.
      </p>
    </div>
  </div>
</template>
