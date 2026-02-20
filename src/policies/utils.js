/**
 * Permission Constants
 * Defined based on backend contract
 */
export const Permissions = {
  Chapters: {
    Create: 'chapters.create',
    Delete: 'chapters.delete',
    Reorder: 'chapters.reorder',
    Show: 'chapters.show',
    Update: 'chapters.update',
  },
  Courses: {
    Delete: 'courses.delete',
    Discussions: 'courses.discussions',
    Learners: 'courses.learners',
    Update: 'courses.update',
  },
  Discussions: {
    Create: 'discussions.create',
    Delete: 'discussions.delete',
    Index: 'discussions.index',
    Show: 'discussions.show',
    Update: 'discussions.update',
  },
  Memberships: {
    AddMember: 'memberships.add_member',
    AssignRoles: 'memberships.assign_roles',
    BanParticipant: 'memberships.ban_participant',
    RemoveMember: 'memberships.remove_member',
    RemoveStaff: 'memberships.remove_staff',
    UnbanParticipant: 'memberships.unban_participant',
  },
  Messages: {
    Create: 'messages.create',
    Delete: 'messages.delete',
    Index: 'messages.index',
    Update: 'messages.update',
  },
  Modules: {
    Create: 'modules.create',
    Delete: 'modules.delete',
    Reorder: 'modules.reorder',
    Update: 'modules.update',
  },
}

/**
 * Check if user has permission
 * @param {string[]} userPermissions - List of permissions user has
 * @param {string} action - Permission string to check
 * @returns {boolean}
 */
export const can = (userPermissions, action) => {
  if (!userPermissions || !Array.isArray(userPermissions)) return false
  return userPermissions.includes(action)
}

/**
 * Check if user is Super Admin or Course Owner
 */
export const isSuperUser = (context) => {
  if (!context) return false
  if (context.isRealmAdmin) return true
  if (context.courseRoles && context.courseRoles.includes('Owner')) return true
  return false
}
