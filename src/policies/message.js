import { Permissions, can, isSuperUser } from './utils'

export const MessagePolicy = {
  canUpdate: (user, message, permissions, context) => {
    if (!user) return false
    if (isSuperUser(context)) return true
    // Owner can update
    if (message.creator?.keycloak_id === user.id) return true
    // Or user with permission
    return can(permissions, Permissions.Messages.Update)
  },
  canDelete: (user, message, permissions, context) => {
    if (!user) return false
    if (isSuperUser(context)) return true
    // Owner can delete
    if (message.creator?.keycloak_id === user.id) return true
    // Or user with permission
    return can(permissions, Permissions.Messages.Delete)
  },
  canPin: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Messages.Update)
  },
}
