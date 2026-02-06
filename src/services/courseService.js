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
  }
};
