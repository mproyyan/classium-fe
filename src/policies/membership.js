import { Permissions, can, isSuperUser } from './utils'

export const MembershipPolicy = {
  canAssignRoles: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Memberships.AssignRoles)
  },
  canRemoveStaff: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Memberships.RemoveStaff)
  },
  canAddMember: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Memberships.AddMember)
  },
  canBanParticipant: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Memberships.BanParticipant)
  },
  canUnbanParticipant: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Memberships.UnbanParticipant)
  },
  canRemoveMember: (permissions, context) => {
    if (isSuperUser(context)) return true
    return can(permissions, Permissions.Memberships.RemoveMember)
  }
}
