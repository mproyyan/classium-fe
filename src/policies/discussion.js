import { Permissions, can, isSuperUser } from './utils'

export const DiscussionPolicy = {
  canUpdate: (user, discussion, permissions, context) => {
    if (!user) return false
    if (isSuperUser(context)) return true
    // Owner can update
    if (discussion.creator?.keycloak_id === user.id) return true
    // Or user with permission
    return can(permissions, Permissions.Discussions.Update)
  },
  canDelete: (user, discussion, permissions, context) => {
    if (!user) return false
    if (isSuperUser(context)) return true
    // Owner can delete
    if (discussion.creator?.keycloak_id === user.id) return true
    // Or user with permission
    return can(permissions, Permissions.Discussions.Delete)
  },
  canPin: (permissions, context) => {
    if (isSuperUser(context)) return true
    // Only users with update permission can pin (e.g. moderators)
    return can(permissions, Permissions.Discussions.Update)
  },
  canClose: (permissions, context) => {
    if (isSuperUser(context)) return true
    // Only users with update permission can close (e.g. moderators)
    return can(permissions, Permissions.Discussions.Update)
  },
}
