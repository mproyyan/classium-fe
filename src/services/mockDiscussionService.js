import { reactive } from 'vue'

// --- Types Reference (from DB Schema) ---
// Table discussions {
//   id uuid [pk]
//   title varchar
//   status varchar // open, closed, archived, etc
//   is_pinned boolean
//   created_at timestamp
//   updated_at timestamp
// }

// --- Initial Dummy Data ---

// Users (Simulated)
// API Spec: id, keycloak_id, email, name. + Avatar (user request)
const users = {
  u1: {
    id: 'u1',
    keycloak_id: 'k1',
    email: 'alex@example.com',
    name: 'Alexander G.',
    avatar: 'https://placehold.co/100?text=AG',
  },
  u2: {
    id: 'u2',
    keycloak_id: 'k2',
    email: 'sarah@example.com',
    name: 'Sarah Connor',
    avatar: 'https://placehold.co/100?text=SC',
  },
  u3: {
    id: 'u3',
    keycloak_id: 'k3',
    email: 'john@example.com',
    name: 'John Doe',
    avatar: 'https://placehold.co/100?text=JD',
  },
  u4: {
    id: 'u4',
    keycloak_id: 'k4',
    email: 'emily@example.com',
    name: 'Emily Blunt',
    avatar: 'https://placehold.co/100?text=EB',
  },
}

const discussions = [
  // Discussion 1
  {
    id: 'd1',
    chapter_id: 'c1',
    moduleId: 'm1',
    courseId: '1',
    creator_id: 'u2',
    title: 'How does Vue compare to React performance-wise?',
    description:
      'I noticed Vue uses templates while React uses JSX. I read somewhere that React "Fiber" makes it faster. Is this true for small apps?',
    status: 'Open',
    is_pinned: false,
    created_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    participants: ['u2', 'u1', 'u3'],
    messages: [
      {
        id: 'msg2',
        discussion_id: 'd1',
        creator_id: 'u1',
        content:
          "Great question, Sarah! \n\nBoth are compiled to optimized JavaScript eventually. Vue's template compiler can sometimes perform static analysis optimizations (hoisting static nodes) that are harder in JSX. \n\nFor small apps, the difference is negligible. Focus on developer experience!",
        created_at: new Date(Date.now() - 160000000).toISOString(),
        is_pinned: false,
      },
      {
        id: 'msg3',
        discussion_id: 'd1',
        creator_id: 'u3',
        content: 'I found Vue easier to start with because of the HTML-like templates.',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        is_pinned: false,
      },
    ],
  },

  // Discussion 2
  {
    id: 'd2',
    chapter_id: 'c1',
    moduleId: 'm1',
    courseId: '1',
    creator_id: 'u1',
    title: '📢 Welcome to the course! Please read strictly.',
    description:
      'Welcome everyone! \n\nPlease keep discussions respectful. Code snippets should be formatted. If you have a specific bug, please provide a reproduction link.',
    status: 'Open',
    is_pinned: true,
    created_at: new Date(Date.now() - 604800000).toISOString(),
    updated_at: new Date(Date.now() - 604800000).toISOString(),
    participants: ['u1'],
    messages: [],
  },

  // Discussion 3
  {
    id: 'd3',
    chapter_id: 'c1',
    moduleId: 'm1',
    courseId: '1',
    creator_id: 'u3',
    title: 'Setup error "command not found: vue"',
    description:
      'I followed the installation guide but when I type `vue create`, it says command not found. I am on Windows.',
    status: 'Open',
    is_pinned: false,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
    participants: ['u3'],
    messages: [],
  },

  // Discussion 4
  {
    id: 'd4',
    chapter_id: 'c2',
    moduleId: 'm1',
    courseId: '1',
    creator_id: 'u2',
    title: 'Is this course free?',
    description: 'Can I share this account with my friend?',
    status: 'Closed',
    is_pinned: false,
    created_at: new Date(Date.now() - 1000000000).toISOString(),
    updated_at: new Date(Date.now() - 990000000).toISOString(),
    participants: ['u2', 'u1'],
    messages: [
      {
        id: 'msg7',
        discussion_id: 'd4',
        creator_id: 'u1',
        content: 'Account sharing is against the TOS. This thread is now closed.',
        created_at: new Date(Date.now() - 990000000).toISOString(),
        is_pinned: false,
      },
    ],
  },
]

const state = reactive({
  discussions,
})

// Helper to format user
const formatUser = (userId) => {
  return (
    users[userId] || {
      id: userId,
      name: 'Unknown User',
      email: '',
      keycloak_id: '',
      avatar: 'https://placehold.co/100?text=?',
    }
  )
}

// Helper to format message
const formatMessage = (msg) => {
  return {
    id: msg.id,
    content: msg.content,
    is_pinned: !!msg.is_pinned,
    creator: formatUser(msg.creator_id),
    created_at: msg.created_at,
    updated_at: msg.updated_at || msg.created_at,
  }
}

// Helper to format discussion
const formatDiscussion = (d) => {
  return {
    id: d.id,
    title: d.title,
    status: d.status,
    is_pinned: !!d.is_pinned,
    description: d.description, // User requested to keep this
    creator: formatUser(d.creator_id),
    chapter: {
      id: d.chapter_id,
      title: 'Chapter Title', // Mock
      position: 1,
    },
    messages: d.messages.map(formatMessage),
    created_at: d.created_at,
    updated_at: d.updated_at,
    replies_count: d.messages.length,
    participant_count: d.participants.length,
  }
}

export const mockDiscussionService = {
  // --- Chapter Context ---

  getChapterDiscussions(chapterId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let chapterDiscussions = state.discussions.filter((d) => d.chapter_id === chapterId)

        if (chapterDiscussions.length === 0) {
          const template = state.discussions.find((d) => d.id === 'd1')
          if (template) {
            chapterDiscussions = [
              {
                ...template,
                id: 'd_fallback_' + Date.now(),
                chapter_id: chapterId,
              },
            ]
          }
        }

        // Sort by is_pinned then updated_at desc
        const sorted = chapterDiscussions.sort((a, b) => {
          if (a.is_pinned && !b.is_pinned) return -1
          if (!a.is_pinned && b.is_pinned) return 1
          return new Date(b.updated_at) - new Date(a.updated_at)
        })

        const formatted = sorted.map(formatDiscussion)
        resolve(JSON.parse(JSON.stringify(formatted)))
      }, 300)
    })
  },

  createDiscussion(chapterId, moduleData, messageData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const now = new Date().toISOString()
        const newDiscussion = {
          id: 'd' + Date.now(),
          chapter_id: chapterId,
          moduleId: moduleData.moduleId,
          courseId: moduleData.courseId,
          creator_id: messageData.userId,
          title:
            messageData.title ||
            messageData.content.substring(0, 50) + (messageData.content.length > 50 ? '...' : ''),
          description: messageData.content,
          status: 'Open',
          is_pinned: false,
          created_at: now,
          updated_at: now,
          participants: [messageData.userId],
          messages: [],
        }
        state.discussions.unshift(newDiscussion)
        resolve(formatDiscussion(newDiscussion))
      }, 400)
    })
  },

  replyToDiscussion(discussionId, replyData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const discussion = state.discussions.find((d) => d.id === discussionId)
        if (discussion) {
          const now = new Date().toISOString()
          const newReply = {
            id: 'msg' + Date.now(),
            discussion_id: discussionId,
            creator_id: replyData.userId,
            content: replyData.content,
            created_at: now,
            is_pinned: false,
          }
          discussion.messages.push(newReply)

          discussion.updated_at = now
          discussion.status = 'Open'
          if (!discussion.participants.includes(replyData.userId)) {
            discussion.participants.push(replyData.userId)
          }

          resolve(formatMessage(newReply))
        } else {
          resolve(null)
        }
      }, 400)
    })
  },

  // --- Management Context ---

  getAllCourseDiscussions(courseId, filters = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let results = state.discussions.filter((d) => d.courseId === courseId)

        if (results.length === 0) {
          results = state.discussions.map((d) => ({
            ...d,
            courseId: courseId,
          }))
        }

        if (filters.moduleId) {
          results = results.filter((d) => d.moduleId === filters.moduleId)
        }
        if (filters.chapterId) {
          results = results.filter((d) => d.chapter_id === filters.chapterId)
        }
        if (filters.status && filters.status !== 'All') {
          results = results.filter((d) => d.status === filters.status)
        }
        if (filters.search) {
          const q = filters.search.toLowerCase()
          results = results.filter(
            (d) =>
              d.title.toLowerCase().includes(q) ||
              d.description?.toLowerCase().includes(q) ||
              d.messages.some((m) => m.content.toLowerCase().includes(q)),
          )
        }

        if (filters.sort === 'Newest') {
          results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        } else {
          results.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
        }

        const formatted = results.map(formatDiscussion)
        resolve(JSON.parse(JSON.stringify(formatted)))
      }, 300)
    })
  },

  togglePin(discussionId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const discussion = state.discussions.find((d) => d.id === discussionId)
        if (discussion) {
          discussion.is_pinned = !discussion.is_pinned
          resolve(discussion.is_pinned)
        }
      }, 200)
    })
  },

  toggleStatus(discussionId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const discussion = state.discussions.find((d) => d.id === discussionId)
        if (discussion) {
          discussion.status = discussion.status === 'Closed' ? 'Open' : 'Closed'
          discussion.updated_at = new Date().toISOString()
          resolve(discussion.status)
        }
      }, 200)
    })
  },

  toggleMessagePin(discussionId, messageId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const discussion = state.discussions.find((d) => d.id === discussionId)
        if (discussion) {
          const message = discussion.messages.find((m) => m.id === messageId)
          if (message) {
            message.is_pinned = !message.is_pinned
            resolve(message.is_pinned)
          } else {
            resolve(false)
          }
        }
      }, 200)
    })
  },

  deleteDiscussion(discussionId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = state.discussions.findIndex((d) => d.id === discussionId)
        if (index !== -1) {
          state.discussions.splice(index, 1)
          resolve(true)
        } else {
          resolve(false)
        }
      }, 200)
    })
  },

  updateDiscussion(discussionId, content) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const discussion = state.discussions.find((d) => d.id === discussionId)
        if (discussion) {
          discussion.description = content.description || content // Simple check
          if (content.title) discussion.title = content.title
          discussion.updated_at = new Date().toISOString()
          resolve(true)
        } else {
          resolve(false)
        }
      }, 200)
    })
  },

  deleteMessage(discussionId, messageId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const discussion = state.discussions.find((d) => d.id === discussionId)
        if (discussion) {
          const index = discussion.messages.findIndex((m) => m.id === messageId)
          if (index !== -1) {
            discussion.messages.splice(index, 1)
            resolve(true)
          } else {
            resolve(false)
          }
        }
      }, 200)
    })
  },

  updateMessage(discussionId, messageId, content) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const discussion = state.discussions.find((d) => d.id === discussionId)
        if (discussion) {
          const message = discussion.messages.find((m) => m.id === messageId)
          if (message) {
            message.content = content
            discussion.updated_at = new Date().toISOString()
            resolve(true)
          } else {
            resolve(false)
          }
        }
      }, 200)
    })
  },
}
