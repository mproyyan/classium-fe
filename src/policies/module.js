import { Permissions, can, isSuperUser } from './utils'

export const ModulePolicy = {
  canCreate: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Modules.Create)
  },
  canUpdate: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Modules.Update)
  },
  canDelete: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Modules.Delete)
  },
  canReorder: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Modules.Reorder)
  }
}
