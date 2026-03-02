import { Permissions, can, isSuperUser } from './utils'

export const ChapterPolicy = {
  canCreate: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Chapters.Create)
  },
  canUpdate: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Chapters.Update)
  },
  canDelete: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Chapters.Delete)
  },
  canReorder: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Chapters.Reorder)
  },
  canShow: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Chapters.Show)
  }
}
