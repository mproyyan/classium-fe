import { ChapterPolicy } from './chapter'
import { CoursePolicy } from './course'
import { DiscussionPolicy } from './discussion'
import { MembershipPolicy } from './membership'
import { MessagePolicy } from './message'
import { ModulePolicy } from './module'
import { Permissions, can } from './utils'

export const Policy = {
  Chapter: ChapterPolicy,
  Course: CoursePolicy,
  Discussion: DiscussionPolicy,
  Membership: MembershipPolicy,
  Message: MessagePolicy,
  Module: ModulePolicy,
}

export { Permissions, can }
