import { reactive } from 'vue';

// Initial Dummy Data
const courses = [
  {
    id: '1',
    title: 'Vue.js 3 Masterclass',
    shortDescription: 'The complete guide to Vue.js 3.',
    description: '# Vue.js 3 Masterclass\n\nLearn Vue.js 3 from scratch!',
    status: 'Draft', // Draft, Published
    visibility: 'Public', // Public, Private
    modules: [
        {
            id: 'm1',
            title: 'Introduction',
            chapters: [
                { id: 'c1', title: 'What is Vue?', status: 'Published', content: '# What is Vue?\n\nVue is a framework.' },
                { id: 'c2', title: 'Setup Environment', status: 'Draft', content: 'Details on setup...' }
            ]
        }
    ]
  }
];

// Reactivity to simulate backend persistence in session
const state = reactive({
  courses
});

export const mockCourseService = {
  getCourse(id) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const course = state.courses.find(c => c.id === id);
        // Deep copy to avoid direct mutation issues before save
        resolve(course ? JSON.parse(JSON.stringify(course)) : null);
      }, 300);
    });
  },

  createCourse(courseData) {
      return new Promise((resolve) => {
          setTimeout(() => {
              const newCourse = {
                  id: 'n' + Date.now(),
                  status: 'Draft',
                  visibility: 'Public', // Default
                  modules: [],
                  ...courseData,
                  // Ensure mandatory fields if not present
                  title: courseData.title || 'Untitled Course',
                  shortDescription: courseData.shortDescription || '',
                  description: courseData.description || '',
              };
              state.courses.push(newCourse);
              resolve(newCourse);
          }, 500);
      });
  },

  updateCourse(id, data) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const index = state.courses.findIndex(c => c.id === id);
            if (index !== -1) {
                state.courses[index] = { ...state.courses[index], ...data };
                resolve(state.courses[index]);
            }
            resolve(null);
        }, 300);
    });
  },

  getModules(courseId) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const course = state.courses.find(c => c.id === courseId);
            resolve(course ? JSON.parse(JSON.stringify(course.modules || [])) : []);
        }, 300);
    });
  },

  createModule(courseId, moduleData) {
      return new Promise((resolve) => {
          setTimeout(() => {
             const course = state.courses.find(c => c.id === courseId);
             if (course) {
                 const newModule = {
                     id: 'm' + Date.now(),
                     chapters: [],
                     ...moduleData
                 };
                 if (!course.modules) course.modules = [];
                 course.modules.push(newModule);
                 resolve(newModule);
             }
          }, 300);
      });
  },

  updateModulesOrder(courseId, newModules) {
      return new Promise((resolve) => {
        setTimeout(() => {
             const course = state.courses.find(c => c.id === courseId);
             if (course) {
                 course.modules = newModules;
                 resolve(true);
             }
        }, 300);
      });
  },

  getModule(courseId, moduleId) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if (course) {
                  const mod = course.modules.find(m => m.id === moduleId);
                  resolve(mod ? JSON.parse(JSON.stringify(mod)) : null);
              }
          }, 300);
      });
  },

  createChapter(courseId, moduleId, chapterData) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if (course) {
                  const mod = course.modules.find(m => m.id === moduleId);
                  if (mod) {
                      const newChapter = {
                          id: 'c' + Date.now(),
                          status: 'Draft',
                          content: '',
                          ...chapterData
                      };
                      if (!mod.chapters) mod.chapters = [];
                      mod.chapters.push(newChapter);
                      resolve(newChapter);
                  }
              }
          }, 300);
      })
  },

  getChapter(courseId, moduleId, chapterId) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if(course) {
                  const mod = course.modules.find(m => m.id === moduleId);
                  if(mod) {
                      const chap = mod.chapters.find(c => c.id === chapterId);
                      resolve(chap ? JSON.parse(JSON.stringify(chap)) : null);
                  }
              }
          }, 300);
      })
  },
  
  updateChapter(courseId, moduleId, chapterId, data) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if(course) {
                  const mod = course.modules.find(m => m.id === moduleId);
                  if(mod) {
                      const chapIndex = mod.chapters.findIndex(c => c.id === chapterId);
                      if (chapIndex !== -1) {
                           mod.chapters[chapIndex] = { ...mod.chapters[chapIndex], ...data };
                           resolve(mod.chapters[chapIndex]);
                      }
                  }
              }
          }, 300);
      })
  }
};
