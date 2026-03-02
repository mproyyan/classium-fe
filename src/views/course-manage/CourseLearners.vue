<script setup>
  import { ref, computed, onMounted, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { courseService } from '../../services/courseService'
  import {
    Search,
    MoreVertical,
    UserX,
    UserCheck,
    Trash2,
    User,
    UserPlus,
    ChevronLeft,
    ChevronRight,
  } from 'lucide-vue-next'
  import BaseModal from '../../components/common/BaseModal.vue'
  import UserSearchInput from '../../components/common/UserSearchInput.vue'
  import { Menu, MenuButton, MenuItems, MenuItem } from '@headlessui/vue'
  import { useAuthStore } from '../../stores/auth'
  import { Policy } from '../../policies'

  const route = useRoute()
  const courseId = route.params.id

  // State
  const learners = ref([])
  const loading = ref(true)
  const filterStatus = ref('')
  const searchQuery = ref('')

  const userPermissions = ref([])
  const courseRoles = ref([])

  const authStore = useAuthStore()

  const policyContext = computed(() => ({
    isRealmAdmin: authStore.isAdmin,
    courseRoles: courseRoles.value,
  }))

  const canAddMember = computed(() => Policy.Membership.canAddMember(userPermissions.value, policyContext.value))
  const canBanParticipant = computed(() => Policy.Membership.canBanParticipant(userPermissions.value, policyContext.value))
  const canUnbanParticipant = computed(() => Policy.Membership.canUnbanParticipant(userPermissions.value, policyContext.value))
  const canRemoveMember = computed(() => Policy.Membership.canRemoveMember(userPermissions.value, policyContext.value))

  const canManageAnyParticipant = computed(() => canBanParticipant.value || canUnbanParticipant.value || canRemoveMember.value)

  // Pagination State
  const page = ref(1)
  const limit = ref(20)
  const total = ref(0)
  const totalPages = computed(() => Math.ceil(total.value / limit.value))

  // Modals State
  const modalState = ref({
    isOpen: false,
    type: 'ban', // ban, unban, remove, invite
    targetUser: null,
    isLoading: false,
    reason: '', // for ban
    selectedUserToAdd: null, // for invite
  })

  // Load Data
  const loadLearners = async () => {
    loading.value = true
    try {
      const params = {
        page: page.value,
        limit: limit.value,
        search: searchQuery.value,
        status: filterStatus.value || undefined, // undefined to exclude if empty
      }
      const response = await courseService.getLearners(courseId, params)
      learners.value = response.data || []
      total.value = response.meta?.total || 0

      if (response.meta) {
        if (response.meta.permissions) userPermissions.value = response.meta.permissions
        if (response.meta.course_roles) courseRoles.value = response.meta.course_roles
      }
    } catch (e) {
      console.error('Failed to load learners', e)
    } finally {
      loading.value = false
    }
  }

  // Debounce search
  let searchTimeout
  watch(searchQuery, () => {
    clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => {
      page.value = 1
      loadLearners()
    }, 500)
  })

  watch(filterStatus, () => {
    page.value = 1
    loadLearners()
  })

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages.value) {
      page.value = newPage
      loadLearners()
    }
  }

  onMounted(() => {
    loadLearners()
  })

  const clearFilters = () => {
    searchQuery.value = ''
    filterStatus.value = ''
  }

  // Actions
  const openModal = (type, user = null) => {
    modalState.value = {
      isOpen: true,
      type,
      targetUser: user,
      isLoading: false,
      reason: '',
      selectedUserToAdd: null,
    }
  }

  const closeModal = () => {
    modalState.value.isOpen = false
    modalState.value.targetUser = null
    modalState.value.reason = ''
    modalState.value.selectedUserToAdd = null
  }

  const handleUserSelectForInvite = (user) => {
    modalState.value.selectedUserToAdd = user
  }

  const handleConfirm = async () => {
    modalState.value.isLoading = true
    const { type, targetUser, reason, selectedUserToAdd } = modalState.value

    try {
      if (type === 'ban') {
        if (!targetUser) return
        await courseService.banMember(courseId, targetUser.user.id, reason)
      } else if (type === 'unban') {
        if (!targetUser) return
        await courseService.unbanMember(courseId, targetUser.user.id)
      } else if (type === 'remove') {
        if (!targetUser) return
        await courseService.removeMembers(courseId, [targetUser.user.id])
      } else if (type === 'invite') {
        if (!selectedUserToAdd) return
        await courseService.addMembers(courseId, [selectedUserToAdd.id])
      }

      await loadLearners()
      closeModal()
    } catch (e) {
      console.error(`Failed to ${type} user`, e)
    } finally {
      modalState.value.isLoading = false
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const getModalTitle = computed(() => {
    switch (modalState.value.type) {
      case 'ban':
        return 'Ban Participant'
      case 'unban':
        return 'Unban Participant'
      case 'remove':
        return 'Remove Participant'
      case 'invite':
        return 'Invite Learner'
      default:
        return ''
    }
  })

  const getConfirmText = computed(() => {
    switch (modalState.value.type) {
      case 'ban':
        return 'Ban'
      case 'unban':
        return 'Unban'
      case 'remove':
        return 'Remove'
      case 'invite':
        return 'Invite'
      default:
        return 'Confirm'
    }
  })

  const getModalType = computed(() => {
    if (modalState.value.type === 'invite') return 'primary'
    if (modalState.value.type === 'unban') return 'primary'
    return 'danger'
  })
</script>

<template>
  <div class="p-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div>
        <h2 class="text-2xl font-semibold text-gray-900">Learners</h2>
        <div class="flex items-center gap-2 mt-1">
          <p class="text-sm text-gray-500">Manage course learners and their access</p>
          <span class="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full"
            >{{ total }} total</span
          >
        </div>
      </div>
      <button
        v-if="canAddMember"
        @click="openModal('invite')"
        class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        <UserPlus class="-ml-1 mr-2 h-4 w-4" aria-hidden="true" />
        Invite Learner
      </button>
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-4 mb-6">
      <div class="relative grow max-w-md">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search class="h-4 w-4 text-gray-400" />
        </div>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search by name or email..."
          class="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
        />
      </div>
      <div class="flex gap-2">
        <select
          v-model="filterStatus"
          class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border text-gray-600"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="banned">Banned</option>
        </select>
      </div>
    </div>

    <!-- List -->
    <div v-if="loading" class="text-center py-12 text-gray-500">Loading participants...</div>

    <!-- Empty State -->
    <div
      v-else-if="learners.length === 0"
      class="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300"
    >
      <template v-if="searchQuery || filterStatus">
        <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100">
          <Search class="h-6 w-6 text-gray-400" />
        </div>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No matching learners</h3>
        <p class="mt-1 text-sm text-gray-500">Try adjusting your search or filters.</p>
        <div class="mt-6">
          <button
            @click="clearFilters"
            type="button"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-indigo-600 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Clear filters
          </button>
        </div>
      </template>
      <template v-else>
        <User class="mx-auto h-12 w-12 text-gray-400" />
        <h3 class="mt-2 text-sm font-medium text-gray-900">No learners yet</h3>
        <p class="mt-1 text-sm text-gray-500">Get started by inviting learners to your course.</p>
        <div class="mt-6">
          <button
            v-if="canAddMember"
            @click="openModal('invite')"
            type="button"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <UserPlus class="-ml-1 mr-2 h-4 w-4" aria-hidden="true" />
            Invite Learner
          </button>
        </div>
      </template>
    </div>

    <div v-else class="border rounded-lg border-gray-200 bg-white shadow-sm flex flex-col">
      <ul role="list" class="divide-y divide-gray-200">
        <li
          v-for="person in learners"
          :key="person.id"
          class="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between gap-4"
        >
          <!-- Identity -->
          <div class="flex items-center min-w-0 flex-1">
            <img
              class="h-10 w-10 rounded-full object-cover border border-gray-200"
              :src="person.user.avatar || 'https://ui-avatars.com/api/?name=' + person.user.name"
              alt=""
            />
            <div class="ml-4 min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-semibold text-gray-900 truncate">{{ person.user.name }}</h3>
              </div>
              <div class="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
                <span class="truncate">{{ person.user.email }}</span>
                <span class="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span class="text-xs"
                  >Joined {{ formatDate(person.joined_at || person.joinedAt) }}</span
                >
              </div>
            </div>
          </div>

          <!-- Status & Actions -->
          <div class="flex items-center gap-6 shrink-0">
            <!-- Status Dot -->
            <div class="flex items-center gap-1.5">
              <span
                :class="[person.is_banned ? 'bg-red-400' : 'bg-green-400', 'h-2 w-2 rounded-full']"
                aria-hidden="true"
              ></span>
              <span
                :class="[
                  person.is_banned ? 'text-red-600 font-medium' : 'text-gray-700',
                  'text-sm capitalize',
                ]"
                >{{ person.is_banned ? 'Banned' : 'Active' }}</span
              >
            </div>

            <!-- Actions Menu -->
            <Menu as="div" class="relative inline-block text-left" v-if="person.role !== 'Owner' && canManageAnyParticipant">
              <div>
                <MenuButton
                  class="flex items-center text-gray-400 hover:text-gray-600 focus:outline-none p-1 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <span class="sr-only">Open options</span>
                  <MoreVertical class="h-5 w-5" aria-hidden="true" />
                </MenuButton>
              </div>

              <transition
                enter-active-class="transition ease-out duration-100"
                enter-from-class="transform opacity-0 scale-95"
                enter-to-class="transform opacity-100 scale-100"
                leave-active-class="transition ease-in duration-75"
                leave-from-class="transform opacity-100 scale-100"
                leave-to-class="transform opacity-0 scale-95"
              >
                <MenuItems
                  class="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50 divide-y divide-gray-100"
                >
                  <div class="py-1">
                    <template v-if="!person.is_banned">
                      <MenuItem v-if="canBanParticipant" v-slot="{ active }">
                        <button
                          @click="openModal('ban', person)"
                          :class="[
                            active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                            'w-full text-left px-4 py-2 text-sm flex items-center gap-2',
                          ]"
                        >
                          <UserX class="w-4 h-4 text-gray-500" /> Ban participant
                        </button>
                      </MenuItem>
                    </template>
                    <template v-else>
                      <MenuItem v-if="canUnbanParticipant" v-slot="{ active }">
                        <button
                          @click="openModal('unban', person)"
                          :class="[
                            active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                            'w-full text-left px-4 py-2 text-sm flex items-center gap-2',
                          ]"
                        >
                          <UserCheck class="w-4 h-4 text-gray-500" /> Unban participant
                        </button>
                      </MenuItem>
                    </template>
                  </div>
                  <div class="py-1" v-if="canRemoveMember">
                    <MenuItem v-slot="{ active }">
                      <button
                        @click="openModal('remove', person)"
                        :class="[
                          active ? 'bg-red-50 text-red-900' : 'text-red-700',
                          'w-full text-left px-4 py-2 text-sm flex items-center gap-2',
                        ]"
                      >
                        <Trash2 class="w-4 h-4 text-red-500" /> Remove from course
                      </button>
                    </MenuItem>
                  </div>
                </MenuItems>
              </transition>
            </Menu>
            <div v-else class="w-7 h-7"></div>
          </div>
        </li>
      </ul>

      <!-- Pagination Controls -->
      <div
        v-if="totalPages > 1"
        class="p-4 border-t border-gray-200 flex items-center justify-between bg-gray-50"
      >
        <div class="text-sm text-gray-500">
          Showing {{ (page - 1) * limit + 1 }} to {{ Math.min(page * limit, total) }} of
          {{ total }} results
        </div>
        <div class="flex gap-2">
          <button
            @click="handlePageChange(page - 1)"
            :disabled="page === 1"
            class="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md"
          >
            {{ page }}
          </span>
          <button
            @click="handlePageChange(page + 1)"
            :disabled="page === totalPages"
            class="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <BaseModal
      :isOpen="modalState.isOpen"
      :type="getModalType"
      :title="getModalTitle"
      :confirmText="getConfirmText"
      :isLoading="modalState.isLoading"
      :disabled="modalState.type === 'invite' && !modalState.selectedUserToAdd"
      @close="closeModal"
      @confirm="handleConfirm"
    >
      <div class="space-y-3">
        <div v-if="modalState.type === 'invite'">
          <p class="text-sm text-gray-500 mb-2">Search for a user to invite to this course.</p>
          <UserSearchInput @select="handleUserSelectForInvite" />
          <div
            v-if="modalState.selectedUserToAdd"
            class="mt-3 flex items-center gap-3 bg-indigo-50 px-3 py-2 rounded-md border border-indigo-100"
          >
            <img
              :src="
                modalState.selectedUserToAdd.avatar ||
                'https://ui-avatars.com/api/?name=' + modalState.selectedUserToAdd.name
              "
              class="w-8 h-8 rounded-full"
            />
            <div>
              <p class="text-sm font-medium text-indigo-900">
                {{ modalState.selectedUserToAdd.name }}
              </p>
              <p class="text-xs text-indigo-700">{{ modalState.selectedUserToAdd.email }}</p>
            </div>
            <button
              @click="modalState.selectedUserToAdd = null"
              class="ml-auto text-xs text-indigo-600 hover:text-indigo-800"
            >
              Change
            </button>
          </div>
        </div>

        <div v-if="modalState.type === 'ban'">
          <p class="text-sm text-gray-500">
            Banned participants will no longer be able to access this course or its content.
          </p>
          <div class="mt-4">
            <label class="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <textarea
              v-model="modalState.reason"
              rows="3"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
              placeholder="Why is this user being banned?"
            ></textarea>
          </div>
        </div>

        <div v-if="modalState.type === 'unban'">
          <p class="text-sm text-gray-500">
            This participant will regain access to the course and be able to resume learning.
          </p>
        </div>

        <div v-if="modalState.type === 'remove'">
          <p class="text-sm text-gray-500">
            This will permanently remove
            <strong>{{ modalState.targetUser?.user?.name }}</strong> from the course. They can
            rejoin only by invitation.
          </p>
        </div>
      </div>
    </BaseModal>
  </div>
</template>
