import api from '../api/axios'

export const roleService = {
  async getRoles() {
    try {
      const response = await api.get('/roles')
      return response.data
    } catch (error) {
      console.error('Failed to fetch roles:', error)
      throw error
    }
  },
}
