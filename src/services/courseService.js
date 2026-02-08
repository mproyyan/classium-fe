import api from '../api/axios'

export const courseService = {
  async getCourses(params = {}) {
    try {
      const response = await api.get('/courses', { params })
      return response.data
    } catch (error) {
      console.error('Failed to fetch courses:', error)
      throw error
    }
  },

  async getCategories(params = {}) {
    try {
      const response = await api.get('/categories', { params })
      return response.data
    } catch (error) {
      console.error('Failed to fetch categories:', error)
      throw error
    }
  },

  async getUserCourses() {
    try {
      const response = await api.get('/courses', {
        params: {
          myCourse: 'all',
          limit: 9,
        },
      })
      return response.data
    } catch (error) {
      console.error('Failed to fetch user courses:', error)
      throw error
    }
  },

  async createCourse(courseData) {
    try {
      const response = await api.post('/courses', courseData)
      return response.data
    } catch (error) {
      console.error('Failed to create course:', error)
      throw error
    }
  },

  async getCourseById(id) {
    try {
      const response = await api.get(`/courses/${id}`)
      return response.data
    } catch (error) {
      console.error(`Failed to fetch course ${id}:`, error)
      throw error
    }
  },

  async updateCourse(id, courseData) {
    try {
      const response = await api.patch(`/courses/${id}`, courseData)
      return response.data
    } catch (error) {
      console.error(`Failed to update course ${id}:`, error)
      throw error
    }
  },

  async deleteCourse(id) {
    try {
      await api.delete(`/courses/${id}`)
      return true
    } catch (error) {
      console.error(`Failed to delete course ${id}:`, error)
      throw error
    }
  },

  async getModules(courseId) {
    try {
      const response = await api.get(`/courses/${courseId}/modules`)
      return response.data
    } catch (error) {
      console.error(`Failed to fetch modules for course ${courseId}:`, error)
      throw error
    }
  },

  async createModule(courseId, moduleData) {
    try {
      const response = await api.post(`/courses/${courseId}/modules`, moduleData)
      return response.data
    } catch (error) {
      console.error(`Failed to create module for course ${courseId}:`, error)
      throw error
    }
  },

  async updateModule(courseId, moduleId, moduleData) {
    try {
      const response = await api.patch(`/courses/${courseId}/modules/${moduleId}`, moduleData)
      return response.data
    } catch (error) {
      console.error(`Failed to update module ${moduleId}:`, error)
      throw error
    }
  },

  async deleteModule(courseId, moduleId) {
    try {
      await api.delete(`/courses/${courseId}/modules/${moduleId}`)
      return true
    } catch (error) {
      console.error(`Failed to delete module ${moduleId}:`, error)
      throw error
    }
  },

  async reorderModules(courseId, orderIds) {
    try {
      const response = await api.put(`/courses/${courseId}/modules`, { order: orderIds })
      return response.data
    } catch (error) {
      console.error(`Failed to reorder modules for course ${courseId}:`, error)
      throw error
    }
  },

  async getModule(courseId, moduleId) {
    try {
      const response = await api.get(`/courses/${courseId}/modules/${moduleId}`)
      return response.data
    } catch (error) {
      console.error(`Failed to fetch module ${moduleId}:`, error)
      throw error
    }
  },

  async getChapter(moduleId, chapterId) {
    try {
      const response = await api.get(`/modules/${moduleId}/chapters/${chapterId}`)
      return response.data
    } catch (error) {
      console.error(`Failed to fetch chapter ${chapterId}:`, error)
      throw error
    }
  },

  async getChapters(moduleId) {
    try {
      const response = await api.get(`/modules/${moduleId}/chapters`)
      return response.data
    } catch (error) {
      console.error(`Failed to fetch chapters for module ${moduleId}:`, error)
      throw error
    }
  },

  async createChapter(courseId, moduleId, chapterData) {
    try {
      const response = await api.post(`/modules/${moduleId}/chapters`, chapterData)
      return response.data
    } catch (error) {
      console.error(`Failed to create chapter for module ${moduleId}:`, error)
      throw error
    }
  },

  async updateChapter(courseId, moduleId, chapterId, chapterData) {
    try {
      // The path is /modules/{moduleId}/chapters/{chapterId} based on openapi.yml
      const response = await api.patch(`/modules/${moduleId}/chapters/${chapterId}`, chapterData)
      return response.data
    } catch (error) {
      console.error(`Failed to update chapter ${chapterId}:`, error)
      throw error
    }
  },

  async deleteChapter(courseId, moduleId, chapterId) {
    try {
      await api.delete(`/modules/${moduleId}/chapters/${chapterId}`)
      return true
    } catch (error) {
      console.error(`Failed to delete chapter ${chapterId}:`, error)
      throw error
    }
  },

  async reorderChapters(courseId, moduleId, orderIds) {
    try {
      const response = await api.put(`/modules/${moduleId}/chapters`, { order: orderIds })
      return response.data
    } catch (error) {
      console.error(`Failed to reorder chapters for module ${moduleId}:`, error)
      throw error
    }
  },

  async getContributors(courseId, params = {}) {
    try {
      const response = await api.get(`/courses/${courseId}/contributors`, { params })
      return response.data
    } catch (error) {
      console.error(`Failed to fetch contributors for course ${courseId}:`, error)
      throw error
    }
  },

  async addContributor(courseId, userId, roleIds) {
    try {
      const response = await api.put(`/courses/${courseId}/staff/${userId}/roles`, {
        role_ids: roleIds,
      })
      return response.data
    } catch (error) {
      console.error(`Failed to add contributor ${userId} to course ${courseId}:`, error)
      throw error
    }
  },
  
  async removeContributor(courseId, userId) {
    try {
      await api.delete(`/courses/${courseId}/staff/${userId}`)
      return true
    } catch (error) {
      console.error(`Failed to remove contributor ${userId} from course ${courseId}:`, error)
      throw error
    }
  },
  async getLearners(courseId, params = {}) {
    try {
      const response = await api.get(`/courses/${courseId}/learners`, { params })
      return response.data
    } catch (error) {
      console.error(`Failed to fetch learners for course ${courseId}:`, error)
      throw error
    }
  },

  async addMembers(courseId, userIds) {
    try {
      const response = await api.post(`/courses/${courseId}/members`, { user_ids: userIds })
      return response.data
    } catch (error) {
      console.error(`Failed to add members to course ${courseId}:`, error)
      throw error
    }
  },

  async removeMembers(courseId, userIds) {
    try {
      // Axios DELETE with body requires 'data' property
      const response = await api.delete(`/courses/${courseId}/members`, {
        data: { user_ids: userIds },
      })
      return response.data
    } catch (error) {
      console.error(`Failed to remove members from course ${courseId}:`, error)
      throw error
    }
  },

  async banMember(courseId, userId, reason) {
    try {
      const response = await api.patch(`/courses/${courseId}/members/${userId}/ban`, { reason })
      return response.data
    } catch (error) {
      console.error(`Failed to ban member ${userId} in course ${courseId}:`, error)
      throw error
    }
  },

  async unbanMember(courseId, userId) {
    try {
      const response = await api.patch(`/courses/${courseId}/members/${userId}/unban`)
      return response.data
    } catch (error) {
      console.error(`Failed to unban member ${userId} in course ${courseId}:`, error)
      throw error
    }
  },
}
