<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { mockCourseService } from '../../services/mockCourseService';
import { 
    Search, 
    MoreVertical, 
    UserX, 
    UserCheck, 
    Trash2, 
    Shield, 
    ShieldCheck, 
    User,
    UserPlus
} from 'lucide-vue-next';
import BaseModal from '../../components/common/BaseModal.vue';
import { Menu, MenuButton, MenuItems, MenuItem } from '@headlessui/vue';

const route = useRoute();
const courseId = route.params.id;

// State
const learners = ref([]);
const loading = ref(true);
const filterStatus = ref('');
const searchQuery = ref('');

// Modals State
const modalState = ref({
    isOpen: false,
    type: 'ban', // ban, unban, remove
    targetUser: null,
    isLoading: false
});

// Load Data
const loadLearners = async () => {
    loading.value = true;
    try {
        learners.value = await mockCourseService.getLearners(courseId);
    } catch (e) {
        console.error("Failed to load learners", e);
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    loadLearners();
});

// Filtering
const clearFilters = () => {
    searchQuery.value = '';
    filterStatus.value = '';
};

const filteredLearners = computed(() => {
    return learners.value.filter(learner => {
        const matchesSearch = 
            learner.name.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
            learner.email.toLowerCase().includes(searchQuery.value.toLowerCase());
        
        const matchesStatus = filterStatus.value ? learner.status === filterStatus.value : true;

        // Strictly filter only learners just in case
        const isLearner = learner.role === 'Learner';

        return matchesSearch && matchesStatus && isLearner;
    });
});

const totalCount = computed(() => learners.value.length);

// Actions
const openModal = (type, user) => {
    modalState.value = {
        isOpen: true,
        type,
        targetUser: user,
        isLoading: false
    };
};

const closeModal = () => {
    modalState.value.isOpen = false;
    modalState.value.targetUser = null;
};

const handleConfirm = async () => {
    if (!modalState.value.targetUser) return;
    
    modalState.value.isLoading = true;
    const { type, targetUser } = modalState.value;

    try {
        if (type === 'ban') {
            await mockCourseService.banLearner(courseId, targetUser.id);
        } else if (type === 'unban') {
            await mockCourseService.unbanLearner(courseId, targetUser.id);
        } else if (type === 'remove') {
            await mockCourseService.removeLearner(courseId, targetUser.id);
        }
        await loadLearners();
        closeModal();
    } catch (e) {
        console.error(`Failed to ${type} user`, e);
    } finally {
        modalState.value.isLoading = false;
    }
};

const getRoleBadgeClasses = (role) => {
    switch (role) {
        case 'Owner': return 'bg-indigo-100 text-indigo-800';
        case 'Contributor': return 'bg-blue-100 text-blue-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

</script>

<template>
    <div class="p-6">
        
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
                <h2 class="text-2xl font-semibold text-gray-900">Learners</h2>
                <div class="flex items-center gap-2 mt-1">
                    <p class="text-sm text-gray-500">Manage course learners and their access</p>
                    <span class="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{{ totalCount }} total</span>
                </div>
            </div>
            <button class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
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
                >
            </div>
            <div class="flex gap-2">
                <select v-model="filterStatus" class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border text-gray-600">
                    <option value="">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Banned">Banned</option>
                </select>
            </div>
        </div>

        <!-- List -->
        <div v-if="loading" class="text-center py-12 text-gray-500">
            Loading participants...
        </div>

        <div v-else-if="filteredLearners.length > 0" class="border rounded-lg overflow-hidden border-gray-200 bg-white shadow-sm">
             <ul role="list" class="divide-y divide-gray-200">
                <li v-for="person in filteredLearners" :key="person.id" class="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between gap-4">
                    
                    <!-- Identity -->
                    <div class="flex items-center min-w-0 flex-1">
                        <img class="h-10 w-10 rounded-full object-cover border border-gray-200" :src="person.avatar" alt="" />
                        <div class="ml-4 min-w-0 flex-1">
                            <div class="flex items-center gap-2">
                                <h3 class="text-sm font-semibold text-gray-900 truncate">{{ person.name }}</h3>
                            </div>
                            <div class="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
                                <span class="truncate">{{ person.email }}</span>
                                <span class="w-1 h-1 bg-gray-300 rounded-full"></span>
                                <span class="text-xs">Joined {{ formatDate(person.joinedAt) }}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Status & Actions -->
                    <div class="flex items-center gap-6 shrink-0">
                         <!-- Status Dot -->
                         <div class="flex items-center gap-1.5">
                            <span :class="[person.status === 'Active' ? 'bg-green-400' : 'bg-red-400', 'h-2 w-2 rounded-full']" aria-hidden="true"></span>
                            <span :class="[person.status === 'Active' ? 'text-gray-700' : 'text-red-600 font-medium', 'text-sm']">{{ person.status }}</span>
                        </div>

                         <!-- Actions Menu -->
                         <Menu as="div" class="relative inline-block text-left" v-if="person.role !== 'Owner'">
                            <div>
                                <MenuButton class="flex items-center text-gray-400 hover:text-gray-600 focus:outline-none p-1 rounded-full hover:bg-gray-100 transition-colors">
                                    <span class="sr-only">Open options</span>
                                    <MoreVertical class="h-5 w-5" aria-hidden="true" />
                                </MenuButton>
                            </div>

                            <transition enter-active-class="transition ease-out duration-100" enter-from-class="transform opacity-0 scale-95" enter-to-class="transform opacity-100 scale-100" leave-active-class="transition ease-in duration-75" leave-from-class="transform opacity-100 scale-100" leave-to-class="transform opacity-0 scale-95">
                                <MenuItems class="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-10 divide-y divide-gray-100">
                                    <div class="py-1">
                                        <template v-if="person.status === 'Active'">
                                            <MenuItem v-slot="{ active }">
                                                <button @click="openModal('ban', person)" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'w-full text-left px-4 py-2 text-sm flex items-center gap-2']">
                                                    <UserX class="w-4 h-4 text-gray-500" /> Ban participant
                                                </button>
                                            </MenuItem>
                                        </template>
                                        <template v-else>
                                            <MenuItem v-slot="{ active }">
                                                <button @click="openModal('unban', person)" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'w-full text-left px-4 py-2 text-sm flex items-center gap-2']">
                                                    <UserCheck class="w-4 h-4 text-gray-500" /> Unban participant
                                                </button>
                                            </MenuItem>
                                        </template>
                                    </div>
                                    <div class="py-1">
                                         <MenuItem v-slot="{ active }">
                                            <button @click="openModal('remove', person)" :class="[active ? 'bg-red-50 text-red-900' : 'text-red-700', 'w-full text-left px-4 py-2 text-sm flex items-center gap-2']">
                                                <Trash2 class="w-4 h-4 text-red-500" /> Remove from course
                                            </button>
                                        </MenuItem>
                                    </div>
                                </MenuItems>
                            </transition>
                        </Menu>
                        <div v-else class="w-7 h-7"></div> <!-- Spacer for alignment if owner -->
                    </div>

                </li>
             </ul>
        </div>

        <!-- Empty State -->
        <div v-else class="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
            <template v-if="searchQuery || filterStatus">
                <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100">
                     <Search class="h-6 w-6 text-gray-400" />
                </div>
                <h3 class="mt-2 text-sm font-medium text-gray-900">No matching learners</h3>
                <p class="mt-1 text-sm text-gray-500">Try adjusting your search or filters.</p>
                <div class="mt-6">
                    <button @click="clearFilters" type="button" class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-indigo-600 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                        Clear filters
                    </button>
                </div>
            </template>
            <template v-else>
                 <User class="mx-auto h-12 w-12 text-gray-400" />
                 <h3 class="mt-2 text-sm font-medium text-gray-900">No learners yet</h3>
                 <p class="mt-1 text-sm text-gray-500">Get started by inviting learners to your course.</p>
                 <div class="mt-6">
                    <button type="button" class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                        <UserPlus class="-ml-1 mr-2 h-4 w-4" aria-hidden="true" />
                        Invite Learner
                    </button>
                </div>
            </template>
        </div>

        <!-- Modals -->
        <BaseModal
            :isOpen="modalState.isOpen"
            :type="modalState.type === 'unban' ? 'primary' : 'danger'"
            :title="modalState.type === 'ban' ? 'Ban Participant' : (modalState.type === 'unban' ? 'Unban Participant' : 'Remove Participant')"
            :confirmText="modalState.type === 'ban' ? 'Ban' : (modalState.type === 'unban' ? 'Unban' : 'Remove')"
            :isLoading="modalState.isLoading"
            @close="closeModal"
            @confirm="handleConfirm"
        >
             <div class="space-y-3">
                 <div v-if="modalState.type === 'ban'">
                     <p class="text-sm text-gray-500">
                         Banned participants will no longer be able to access this course or its content.
                     </p>
                     <div class="flex items-center gap-2 mt-4">
                         <input type="checkbox" id="notify" class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500">
                         <label for="notify" class="text-sm text-gray-700">Notify participant by email</label>
                     </div>
                 </div>

                 <div v-if="modalState.type === 'unban'">
                     <p class="text-sm text-gray-500">
                         This participant will regain access to the course and be able to resume learning.
                     </p>
                 </div>

                 <div v-if="modalState.type === 'remove'">
                     <p class="text-sm text-gray-500">
                         This will permanently remove <strong>{{ modalState.targetUser?.name }}</strong> from the course.
                         They can rejoin only by invitation.
                     </p>
                 </div>
             </div>
        </BaseModal>

    </div>
</template>
