import { DiscussionPolicy } from './discussion'
import { MessagePolicy } from './message'
import { Permissions, can } from './utils'

export const Policy = {
  Discussion: DiscussionPolicy,
  Message: MessagePolicy,
}

export { Permissions, can }
