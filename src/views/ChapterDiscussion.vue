<script setup>
  import { ref, onMounted, computed, watch } from 'vue'
  import { discussionService } from '../services/discussionService'
  import { useAuthStore } from '../stores/auth'
  import { Policy } from '../policies'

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
  const newTitle = ref('')
  const newDescription = ref('')
  const replyContent = ref({}) // Map of messageId -> reply text
  const showReplyInput = ref({}) // Map of messageId -> boolean
  const permissions = ref([]) // User permissions for this resource context
  const courseRoles = ref([]) // Roles available in the course (not used directly for logic but good to have)

  // Current User Info
  const currentUser = computed(() => ({
    id: authStore.user?.id,
    name: authStore.user?.name,
    avatar: authStore.user?.avatar, // might be null
  }))

  // Policy Context
  const policyContext = computed(() => ({
    isRealmAdmin: authStore.isAdmin,
    courseRoles: courseRoles.value,
  }))

  const loadDiscussions = async () => {
    if (!props.chapterId) return
    isLoading.value = true
    try {
      const response = await discussionService.getChapterDiscussions(props.chapterId)
      discussions.value = response.data
      // API returns meta with permissions and course_roles
      if (response.meta) {
        permissions.value = response.meta.permissions || []
        courseRoles.value = response.meta.course_roles || []
      }
    } catch (e) {
      console.error(e)
    }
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
    if (!newTitle.value.trim()) return

    try {
      const discussionData = {
        title: newTitle.value,
        description: newDescription.value,
      }

      await discussionService.createDiscussion(props.chapterId, discussionData)
      newTitle.value = ''
      newDescription.value = ''
      loadDiscussions()
    } catch (error) {
      alert('Failed to post discussion')
    }
  }

  const toggleReply = (discussionId) => {
    showReplyInput.value[discussionId] = !showReplyInput.value[discussionId]
    if (!showReplyInput.value[discussionId]) {
      replyContent.value[discussionId] = ''
    }
  }

  const sendReply = async (discussionId) => {
    const content = replyContent.value[discussionId]
    if (!content?.trim()) return

    try {
      await discussionService.postMessage(discussionId, { content })

      // Cleanup
      replyContent.value[discussionId] = ''
      showReplyInput.value[discussionId] = false
      loadDiscussions()
    } catch (error) {
      alert('Failed to post reply')
    }
  }

  const activeMenu = ref(null)
  const editingId = ref(null)
  const editContent = ref('')
  const editTitle = ref('')

  const toggleMenu = (id) => {
    if (activeMenu.value === id) {
      activeMenu.value = null
    } else {
      activeMenu.value = id
    }
  }

  const startEdit = (id, content, title = null) => {
    editingId.value = id
    editContent.value = content
    editTitle.value = title || ''
    activeMenu.value = null
  }

  const cancelEdit = () => {
    editingId.value = null
    editContent.value = ''
    editTitle.value = ''
  }

  const saveEdit = async (discussionId, messageId) => {
    if (!editContent.value.trim() && !editTitle.value.trim()) return

    const discussion = discussions.value.find((d) => d.id === discussionId)
    if (!discussion) return

    try {
      // If messageId is provided, update message. Else update discussion description (& title).
      if (messageId) {
        const message = discussion.messages.find((m) => m.id === messageId)
        if (message) {
          await discussionService.updateMessage(discussionId, messageId, {
            content: editContent.value,
            is_pinned: message.is_pinned,
          })
        }
      } else {
        await discussionService.updateDiscussion(discussionId, {
          title: editTitle.value,
          description: editContent.value,
          status: discussion.status,
          is_pinned: discussion.is_pinned,
        })
      }
      editingId.value = null
      editContent.value = ''
      editTitle.value = ''
      loadDiscussions()
    } catch (error) {
      alert('Failed to update')
    }
  }

  const deleteMessage = async (discussionId, messageId) => {
    if (confirm('Are you sure you want to delete this message?')) {
      try {
        await discussionService.deleteMessage(discussionId, messageId)
        loadDiscussions()
      } catch (error) {
        alert('Failed to delete message')
      }
    }
  }

  const deleteDiscussion = async (discussionId) => {
    if (confirm('Are you sure you want to delete this discussion thread? This cannot be undone.')) {
      try {
        await discussionService.deleteDiscussion(discussionId)
        loadDiscussions()
      } catch (error) {
        alert('Failed to delete discussion')
      }
    }
  }

  const togglePin = async (discussion) => {
    try {
      await discussionService.togglePin(discussion)
      activeMenu.value = null
      loadDiscussions()
    } catch (error) {
      alert('Failed to pin/unpin')
    }
  }

  const toggleStatus = async (discussion) => {
    try {
      await discussionService.toggleStatus(discussion)
      activeMenu.value = null
      loadDiscussions()
    } catch (error) {
      alert('Failed to change status')
    }
  }

  const toggleMessagePin = async (discussionId, message) => {
    try {
      await discussionService.toggleMessagePin(discussionId, message)
      activeMenu.value = null
      loadDiscussions()
    } catch (error) {
      alert('Failed to pin/unpin message')
    }
  }

  const formatDate = (isoString) => {
    if (!isoString) return ''
    const date = new Date(isoString)
    if (isNaN(date.getTime())) return 'Just now'

    // Simple relative time
    const diff = (new Date() - date) / 1000 // seconds
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`

    return (
      date.toLocaleDateString() +
      ' ' +
      date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    )
  }

  const getAvatar = (user) => {
    return (
      user?.avatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=random`
    )
  }

  const getBadges = (user) => {
    return user?.course_roles || []
  }

  const vClickOutside = {
    mounted(el, binding) {
      el.clickOutsideEvent = function (event) {
        if (!(el === event.target || el.contains(event.target))) {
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
          :src="getAvatar(currentUser)"
          alt="Avatar"
          class="h-10 w-10 rounded-full border border-gray-300"
        />
        <div class="flex-1 space-y-3">
          <input
            v-model="newTitle"
            type="text"
            placeholder="Ask a question or share your thoughts about this chapter..."
            class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3 border"
          />
          <textarea
            v-model="newDescription"
            rows="3"
            placeholder="Any detail would help (optional)"
            class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3 border"
          ></textarea>
          <div class="mt-3 flex justify-end">
            <button
              @click="postMessage"
              :disabled="!newTitle.trim()"
              :class="[
                'inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500',
                newTitle.trim()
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
        <!-- Discussion Content -->
        <div>
          <div class="flex gap-4">
            <img
              :src="getAvatar(discussion.creator)"
              class="h-10 w-10 rounded-full border border-gray-200"
              :alt="discussion.creator?.name"
            />
            <div class="flex-1">
              <!-- Meta -->
              <div class="flex items-center gap-2 mb-1 flex-wrap">
                <span class="text-sm font-semibold text-gray-900">
                  {{ discussion.creator?.name || 'Unknown' }}
                </span>

                <!-- Badges -->
                <span
                  v-for="role in getBadges(discussion.creator)"
                  :key="role"
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800"
                >
                  {{ role }}
                </span>

                <span class="text-xs text-gray-500">{{ formatDate(discussion.created_at) }}</span>
                <svg
                  v-if="discussion.is_pinned"
                  class="ml-2 w-3 h-3 text-amber-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                </svg>
                <svg
                  v-if="discussion.status?.toLowerCase() === 'closed'"
                  class="ml-1 w-3 h-3 text-gray-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                    clip-rule="evenodd"
                  />
                </svg>

                <!-- Three-dot Menu for Discussion -->
                <div
                  class="relative ml-auto"
                  v-if="
                    Policy.Discussion.canUpdate(
                      currentUser,
                      discussion,
                      permissions,
                      policyContext,
                    ) ||
                    Policy.Discussion.canDelete(
                      currentUser,
                      discussion,
                      permissions,
                      policyContext,
                    ) ||
                    Policy.Discussion.canPin(permissions, policyContext) ||
                    Policy.Discussion.canClose(permissions, policyContext)
                  "
                >
                  <button
                    @click.stop="toggleMenu(discussion.id)"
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
                    v-if="activeMenu === discussion.id"
                    class="absolute right-0 mt-1 w-40 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200"
                    v-click-outside="() => (activeMenu = null)"
                  >
                    <button
                      v-if="
                        Policy.Discussion.canUpdate(
                          currentUser,
                          discussion,
                          permissions,
                          policyContext,
                        )
                      "
                      @click="startEdit(discussion.id, discussion.description, discussion.title)"
                      class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                    >
                      Update
                    </button>
                    <button
                      v-if="Policy.Discussion.canPin(permissions, policyContext)"
                      @click="togglePin(discussion)"
                      class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                    >
                      {{ discussion.is_pinned ? 'Unpin' : 'Pin' }}
                    </button>
                    <button
                      v-if="Policy.Discussion.canClose(permissions, policyContext)"
                      @click="toggleStatus(discussion)"
                      class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                    >
                      {{ discussion.status?.toLowerCase() === 'closed' ? 'Open' : 'Close' }}
                    </button>
                    <div
                      v-if="
                        (Policy.Discussion.canUpdate(
                          currentUser,
                          discussion,
                          permissions,
                          policyContext,
                        ) ||
                          Policy.Discussion.canPin(permissions, policyContext)) &&
                        Policy.Discussion.canDelete(
                          currentUser,
                          discussion,
                          permissions,
                          policyContext,
                        )
                      "
                      class="border-t border-gray-100 my-1"
                    ></div>
                    <button
                      v-if="
                        Policy.Discussion.canDelete(
                          currentUser,
                          discussion,
                          permissions,
                          policyContext,
                        )
                      "
                      @click="deleteDiscussion(discussion.id)"
                      class="block w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              <!-- Content or Edit Mode -->
              <div v-if="editingId === discussion.id">
                <input
                  v-model="editTitle"
                  type="text"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 mb-2 border font-semibold"
                  placeholder="Discussion Title"
                />
                <textarea
                  v-model="editContent"
                  rows="3"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                  placeholder="Discussion Description"
                ></textarea>
                <div class="mt-2 flex justify-end gap-2">
                  <button @click="cancelEdit" class="text-xs text-gray-500 hover:text-gray-700">
                    Cancel
                  </button>
                  <button
                    @click="saveEdit(discussion.id)"
                    class="px-3 py-1 bg-indigo-600 text-white rounded text-xs"
                  >
                    Save
                  </button>
                </div>
              </div>
              <div v-else>
                <h3 class="font-semibold text-gray-900 mb-1">{{ discussion.title }}</h3>
                <div class="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                  {{ discussion.description }}
                </div>
              </div>

              <!-- Actions -->
              <div class="mt-2 flex items-center gap-4">
                <button
                  v-if="discussion.status?.toLowerCase() !== 'closed'"
                  @click="toggleReply(discussion.id)"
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
              <div v-if="showReplyInput[discussion.id]" class="mt-4 flex gap-3">
                <div class="flex-1">
                  <textarea
                    v-model="replyContent[discussion.id]"
                    rows="2"
                    class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 text-xs border"
                    placeholder="Write a reply..."
                  ></textarea>
                  <div class="mt-2 flex justify-end gap-2">
                    <button
                      @click="toggleReply(discussion.id)"
                      class="px-2 py-1 text-xs text-gray-500 hover:text-gray-700"
                    >
                      Cancel
                    </button>
                    <button
                      @click="sendReply(discussion.id)"
                      class="px-3 py-1 bg-indigo-600 text-white rounded text-xs font-medium hover:bg-indigo-700"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              </div>

              <!-- Replies -->
              <div
                v-if="discussion.messages && discussion.messages.length > 0"
                class="mt-4 space-y-4 border-l-2 border-gray-100 pl-4"
              >
                <div v-for="message in discussion.messages" :key="message.id" class="flex gap-3">
                  <img
                    :src="getAvatar(message.creator)"
                    class="h-8 w-8 rounded-full border border-gray-200"
                    :alt="message.creator?.name"
                  />
                  <div class="flex-1 bg-gray-50 rounded-lg pl-2 pb-3 group relative">
                    <div class="flex items-center gap-2 mb-1 flex-wrap">
                      <span class="text-sm font-semibold text-gray-900">
                        {{ message.creator?.name || 'Unknown' }}
                      </span>

                      <!-- Badges -->
                      <span
                        v-for="role in getBadges(message.creator)"
                        :key="role"
                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800"
                      >
                        {{ role }}
                      </span>

                      <span class="text-xs text-gray-500">{{
                        formatDate(message.created_at)
                      }}</span>

                      <svg
                        v-if="message.is_pinned"
                        class="ml-2 w-3 h-3 text-amber-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                      </svg>

                      <!-- Three-dot Menu for Reply -->
                      <div
                        class="relative ml-auto"
                        v-if="
                          Policy.Message.canUpdate(
                            currentUser,
                            message,
                            permissions,
                            policyContext,
                          ) ||
                          Policy.Message.canDelete(
                            currentUser,
                            message,
                            permissions,
                            policyContext,
                          ) ||
                          Policy.Message.canPin(permissions, policyContext)
                        "
                      >
                        <button
                          @click.stop="toggleMenu(message.id)"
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
                          v-if="activeMenu === message.id"
                          class="absolute right-0 mt-1 w-32 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200"
                          v-click-outside="() => (activeMenu = null)"
                        >
                          <button
                            v-if="
                              Policy.Message.canUpdate(
                                currentUser,
                                message,
                                permissions,
                                policyContext,
                              )
                            "
                            @click="startEdit(message.id, message.content)"
                            class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                          >
                            Update
                          </button>
                          <button
                            v-if="Policy.Message.canPin(permissions, policyContext)"
                            @click="toggleMessagePin(discussion.id, message)"
                            class="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
                          >
                            {{ message.is_pinned ? 'Unpin' : 'Pin' }}
                          </button>
                          <button
                            v-if="
                              Policy.Message.canDelete(
                                currentUser,
                                message,
                                permissions,
                                policyContext,
                              )
                            "
                            @click="deleteMessage(discussion.id, message.id)"
                            class="block w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>

                    <!-- Content or Edit Mode -->
                    <div v-if="editingId === message.id">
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
                          @click="saveEdit(discussion.id, message.id)"
                          class="px-2 py-1 bg-indigo-600 text-white rounded text-xs"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                    <div v-else class="text-gray-700 text-sm">{{ message.content }}</div>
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
