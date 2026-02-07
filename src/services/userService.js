import api from '../api/axios'

export const userService = {
  async searchUsers(query) {
    try {
      const response = await api.get('/users', {
        params: { search: query },
      })
      return response.data
    } catch (error) {
      console.error('Failed to search users:', error)
      throw error
    }
  },
}
