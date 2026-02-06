import api from '../api/axios';

export const courseService = {
  async getUserCourses() {
    try {
      const response = await api.get('/courses', {
        params: {
          myCourse: 'all',
          limit: 9,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user courses:', error);
      throw error;
    }
  },

  async createCourse(courseData) {
    try {
      const response = await api.post('/courses', courseData);
      return response.data;
    } catch (error) {
      console.error('Failed to create course:', error);
      throw error;
    }
  },

  async getCourseById(id) {
    try {
      const response = await api.get(`/courses/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch course ${id}:`, error);
      throw error;
    }
  },

  async updateCourse(id, courseData) {
    try {
      const response = await api.patch(`/courses/${id}`, courseData);
      return response.data;
    } catch (error) {
      console.error(`Failed to update course ${id}:`, error);
      throw error;
    }
  },

  async deleteCourse(id) {
    try {
      const response = await api.delete(`/courses/${id}`);
      return true;
    } catch (error) {
      console.error(`Failed to delete course ${id}:`, error);
      throw error;
    }
  },

  async getModules(courseId) {
    try {
      const response = await api.get(`/courses/${courseId}/modules`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch modules for course ${courseId}:`, error);
      throw error;
    }
  },

  async createModule(courseId, moduleData) {
    try {
      const response = await api.post(`/courses/${courseId}/modules`, moduleData);
      return response.data;
    } catch (error) {
      console.error(`Failed to create module for course ${courseId}:`, error);
      throw error;
    }
  },

  async updateModule(courseId, moduleId, moduleData) {
    try {
      const response = await api.patch(`/courses/${courseId}/modules/${moduleId}`, moduleData);
      return response.data;
    } catch (error) {
      console.error(`Failed to update module ${moduleId}:`, error);
      throw error;
    }
  },

  async deleteModule(courseId, moduleId) {
    try {
      await api.delete(`/courses/${courseId}/modules/${moduleId}`);
      return true;
    } catch (error) {
      console.error(`Failed to delete module ${moduleId}:`, error);
      throw error;
    }
  },

  async reorderModules(courseId, orderIds) {
    try {
      const response = await api.put(`/courses/${courseId}/modules`, { order: orderIds });
      return response.data;
    } catch (error) {
      console.error(`Failed to reorder modules for course ${courseId}:`, error);
      throw error;
    }
  }
};
