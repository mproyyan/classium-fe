import api from '../api/axios'

export const discussionService = {
  // --- Course Context ---

  async getCourseDiscussions(courseId, params = {}) {
    try {
      const response = await api.get(`/courses/${courseId}/discussions`, { params })
      return {
        data: response.data.data,
        meta: response.data.meta,
      }
    } catch (error) {
      console.error(`Failed to fetch discussions for course ${courseId}:`, error)
      throw error
    }
  },

  // --- Chapter Context ---

  async getChapterDiscussions(chapterId) {
    try {
      const response = await api.get(`/chapters/${chapterId}/discussions`)
      return {
        data: response.data.data,
        meta: response.data.meta, // includes permissions and course_roles
      }
    } catch (error) {
      console.error(`Failed to fetch discussions for chapter ${chapterId}:`, error)
      throw error
    }
  },

  async createDiscussion(chapterId, discussionData) {
    try {
      const response = await api.post(`/chapters/${chapterId}/discussions`, discussionData)
      return response.data.data
    } catch (error) {
      console.error(`Failed to create discussion for chapter ${chapterId}:`, error)
      throw error
    }
  },

  // --- Discussion Context ---

  async getDiscussion(discussionId) {
    try {
      const response = await api.get(`/discussions/${discussionId}`)
      return {
        data: response.data.data,
        meta: response.data.meta,
      }
    } catch (error) {
      console.error(`Failed to fetch discussion ${discussionId}:`, error)
      throw error
    }
  },

  async updateDiscussion(discussionId, data) {
    try {
      const response = await api.patch(`/discussions/${discussionId}`, data)
      return response.data.data
    } catch (error) {
      console.error(`Failed to update discussion ${discussionId}:`, error)
      throw error
    }
  },

  async deleteDiscussion(discussionId) {
    try {
      await api.delete(`/discussions/${discussionId}`)
      return true
    } catch (error) {
      console.error(`Failed to delete discussion ${discussionId}:`, error)
      throw error
    }
  },

  // --- Message Context ---

  async getMessages(discussionId) {
    try {
      const response = await api.get(`/discussions/${discussionId}/messages`)
      return {
        data: response.data.data,
        meta: response.data.meta,
      }
    } catch (error) {
      console.error(`Failed to fetch messages for discussion ${discussionId}:`, error)
      throw error
    }
  },

  async postMessage(discussionId, messageData) {
    try {
      const response = await api.post(`/discussions/${discussionId}/messages`, messageData)
      return response.data.data
    } catch (error) {
      console.error(`Failed to post message to discussion ${discussionId}:`, error)
      throw error
    }
  },

  async updateMessage(discussionId, messageId, data) {
    try {
      const response = await api.patch(`/discussions/${discussionId}/messages/${messageId}`, data)
      return response.data.data
    } catch (error) {
      console.error(`Failed to update message ${messageId}:`, error)
      throw error
    }
  },

  async deleteMessage(discussionId, messageId) {
    try {
      await api.delete(`/discussions/${discussionId}/messages/${messageId}`)
      return true
    } catch (error) {
      console.error(`Failed to delete message ${messageId}:`, error)
      throw error
    }
  },

  // --- Helper Methods for specific actions ---

  async togglePin(discussion) {
    return this.updateDiscussion(discussion.id, {
      title: discussion.title,
      description: discussion.description,
      status: discussion.status,
      is_pinned: !discussion.is_pinned,
    })
  },

  async toggleStatus(discussion) {
    const currentStatus = discussion.status?.toLowerCase()
    const newStatus = currentStatus === 'closed' ? 'open' : 'closed'
    return this.updateDiscussion(discussion.id, {
      title: discussion.title,
      description: discussion.description,
      status: newStatus,
      is_pinned: discussion.is_pinned,
    })
  },

  async toggleMessagePin(discussionId, message) {
    return this.updateMessage(discussionId, message.id, {
      content: message.content,
      is_pinned: !message.is_pinned,
    })
  },
}
