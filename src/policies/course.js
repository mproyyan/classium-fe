import { Permissions, can, isSuperUser } from './utils'

export const CoursePolicy = {
  canUpdate: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Courses.Update)
  },
  canDelete: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Courses.Delete)
  },
  canManageDiscussions: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Courses.Discussions)
  },
  canManageLearners: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Courses.Learners)
  }
}
