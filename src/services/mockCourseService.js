import { reactive } from 'vue';

// Initial Dummy Data
const courses = [
  {
    id: '1',
    title: 'Vue.js 3 Masterclass',
    shortDescription: 'The complete guide to Vue.js 3.',
    description: '# Vue.js 3 Masterclass\n\nLearn Vue.js 3 from scratch!',
    status: 'Draft', // Draft, Published
    category: 'Development',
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
                  id: 'n' + Date.now(),
                  status: 'Draft',
                  modules: [],
                  category: '', // Default
                  ...courseData,
                  // Ensure mandatory fields if not present
                  title: courseData.title || 'Untitled Course',
                  shortDescription: courseData.shortDescription || '',
                  description: courseData.description || '',
                  category: courseData.category || '',
              };
              state.courses.push(newCourse);
              resolve(newCourse);
          }, 500);
      });
  },

  deleteCourse(id) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const index = state.courses.findIndex(c => c.id === id);
            if (index !== -1) {
                state.courses.splice(index, 1);
                resolve(true);
            } else {
                resolve(false);
            }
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

  updateModulesOrder(courseId, orderedIds) {
      return new Promise((resolve) => {
        setTimeout(() => {
             const course = state.courses.find(c => c.id === courseId);
             if (course && course.modules) {
                 // Sort modules based on the orderedIds
                 const moduleMap = new Map(course.modules.map(m => [m.id, m]));
                 course.modules = orderedIds.map(id => moduleMap.get(id)).filter(Boolean);
                 resolve(true);
             }
             resolve(false);
        }, 300);
      });
  },

  updateChaptersOrder(courseId, moduleId, orderedIds) {
      return new Promise((resolve) => {
        setTimeout(() => {
             const course = state.courses.find(c => c.id === courseId);
             if (course) {
                 const mod = course.modules.find(m => m.id === moduleId);
                 if (mod && mod.chapters) {
                     const chapterMap = new Map(mod.chapters.map(c => [c.id, c]));
                     mod.chapters = orderedIds.map(id => chapterMap.get(id)).filter(Boolean);
                     resolve(true);
                 }
             }
             resolve(false);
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

  updateModule(courseId, moduleId, data) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if (course) {
                  const index = course.modules.findIndex(m => m.id === moduleId);
                  if(index !== -1) {
                       course.modules[index] = { ...course.modules[index], ...data };
                       resolve(course.modules[index]);
                  }
              }
              resolve(null);
          }, 300);
      });
  },

  deleteModule(courseId, moduleId) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if (course && course.modules) {
                  course.modules = course.modules.filter(m => m.id !== moduleId);
                  resolve(true);
              }
              resolve(false);
          }, 300);
      });
  },

  deleteChapter(courseId, moduleId, chapterId) {
       return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if (course) {
                  const mod = course.modules.find(m => m.id === moduleId);
                  if(mod && mod.chapters) {
                      mod.chapters = mod.chapters.filter(c => c.id !== chapterId);
                      resolve(true);
                  }
              }
              resolve(false);
          }, 300);
      });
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
  },

  getContributors(courseId) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              resolve(course ? JSON.parse(JSON.stringify(course.contributors || [])) : []);
          }, 300);
      });
  },

  removeContributor(courseId, contributorId) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if(course && course.contributors) {
                  course.contributors = course.contributors.filter(c => c.id !== contributorId);
                  resolve(true);
              } else {
                  resolve(false);
              }
          }, 300);
      });
  },

  // --- User & Role Management Mock ---

  searchUsers(query) {
      return new Promise(resolve => {
          setTimeout(() => {
              const q = query.toLowerCase();
              const users = [
                  { id: 'u1', name: 'Alice Johnson', email: 'alice@example.com', avatar: 'https://placehold.co/100?text=A' },
                  { id: 'u2', name: 'Bob Smith', email: 'bob@example.com', avatar: 'https://placehold.co/100?text=B' },
                  { id: 'u3', name: 'Charlie Brown', email: 'charlie@example.com', avatar: 'https://placehold.co/100?text=C' },
                  { id: 'u4', name: 'David Lee', email: 'david@example.com', avatar: 'https://placehold.co/100?text=D' },
              ];
              const results = users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
              resolve(results);
          }, 200);
      });
  },

  getRoles() {
      return new Promise(resolve => {
          setTimeout(() => {
              resolve([
                  { id: 'r1', name: 'Owner', description: 'Full access to the course' },
                  { id: 'r2', name: 'Co-Owner', description: 'Can edit content and settings, but cannot delete course' },
                  { id: 'r3', name: 'Contributor', description: 'Can edit content' },
                  { id: 'r4', name: 'Viewer', description: 'Read-only access' },
                  { id: 'r5', name: 'Grader', description: 'Can grade submissions' }
              ]);
          }, 200);
      });
  },

  getCategories() {
      return new Promise(resolve => {
          setTimeout(() => {
              resolve([
                  'Development',
                  'Business',
                  'Finance & Accounting',
                  'IT & Software',
                  'Office Productivity',
                  'Personal Development',
                  'Design',
                  'Marketing',
                  'Lifestyle',
                  'Photography & Video',
                  'Health & Fitness',
                  'Music',
                  'Teaching & Academics'
              ]);
          }, 200);
      });
  },

  addContributor(courseId, user, roles) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if(course) {
                  if(!course.contributors) course.contributors = [];
                  // Check if exists
                  const existingIndex = course.contributors.findIndex(c => c.id === user.id);
                  if (existingIndex !== -1) {
                      // Update roles if exists
                      course.contributors[existingIndex].roles = roles;
                      resolve(course.contributors[existingIndex]);
                  } else {
                      const newContributor = {
                          ...user,
                          roles: roles // Array of role names or objects
                      };
                      course.contributors.push(newContributor);
                      resolve(newContributor);
                  }
              }
          }, 300);
      });
  },

  // --- Learners Management Mock ---

  getLearners(courseId) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if (!course) { 
                  resolve([]); 
                  return;
              }
              
              // Seed random learners if not present
              if (!course.learners) {
                  course.learners = [
                    { id: 'l1', name: 'John Doe', email: 'john@example.com', avatar: 'https://placehold.co/100?text=JD', role: 'Learner', status: 'Active', joinedAt: '2023-10-01' },
                    { id: 'l2', name: 'Jane Smith', email: 'jane@example.com', avatar: 'https://placehold.co/100?text=JS', role: 'Learner', status: 'Active', joinedAt: '2023-10-05' },
                    { id: 'l3', name: 'Mike Ross', email: 'mike@example.com', avatar: 'https://placehold.co/100?text=MR', role: 'Learner', status: 'Banned', joinedAt: '2023-09-15' },
                    { id: 'l4', name: 'Rachel Zane', email: 'rachel@example.com', avatar: 'https://placehold.co/100?text=RZ', role: 'Learner', status: 'Active', joinedAt: '2023-11-20' },
                  ];
                  // Also include contributors/owners as participants but with their roles? 
                  // The prompt distinguishes "Learners" tab but the UI says "Participants" and includes filters for Owner/Contributor.
                  // So we should probably merge them or just have one "participants" list.
                  // But let's stick to "learners" being the list for now, and maybe we can mock standardizing it.
                  // Actually the requirement says "Participants" under "Learners" tab. 
                  // Let's add the owner as a participant too for completeness.
                  // owner removed as per requirement to only show learners
              }
              resolve(JSON.parse(JSON.stringify(course.learners)));
          }, 300);
      });
  },

  banLearner(courseId, learnerId) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if (course && course.learners) {
                  const learner = course.learners.find(l => l.id === learnerId);
                  if (learner) {
                      learner.status = 'Banned';
                      resolve(true);
                  } else {
                      resolve(false);
                  }
              } else {
                  resolve(false);
              }
          }, 300);
      });
  },

  unbanLearner(courseId, learnerId) {
       return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if (course && course.learners) {
                  const learner = course.learners.find(l => l.id === learnerId);
                  if (learner) {
                      learner.status = 'Active';
                      resolve(true);
                  } else {
                      resolve(false);
                  }
              } else {
                  resolve(false);
              }
          }, 300);
      });
  },

  removeLearner(courseId, learnerId) {
      return new Promise(resolve => {
          setTimeout(() => {
              const course = state.courses.find(c => c.id === courseId);
              if (course && course.learners) {
                  course.learners = course.learners.filter(l => l.id !== learnerId);
                  resolve(true);
              } else {
                  resolve(false);
              }
          }, 300);
      });
  }
};
