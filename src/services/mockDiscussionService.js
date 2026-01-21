import { reactive } from 'vue';

// --- Types Reference (from DB Schema) ---
// Table discussions {
//   id uuid [pk]
//   chapter_id uuid [not null, ref: > chapters.id]
//   creator_id uuid [not null, ref: > users.id]
//   title varchar
//   status varchar // open, closed, archived, etc
//   created_at timestamp
//   updated_at timestamp
// }

// Table discussion_messages {
//   id uuid [pk]
//   discussion_id uuid [not null, ref: > discussions.id]
//   user_id uuid [not null, ref: > users.id]
//   content text
//   created_at timestamp
//   updated_at timestamp
// }

// --- Initial Dummy Data ---

// Users (Simulated)
const users = {
    'u1': { id: 'u1', name: 'Alexander G.', avatar: 'https://placehold.co/100?text=AG', role: 'Owner' },
    'u2': { id: 'u2', name: 'Sarah Connor', avatar: 'https://placehold.co/100?text=SC', role: 'Learner' },
    'u3': { id: 'u3', name: 'John Doe', avatar: 'https://placehold.co/100?text=JD', role: 'Learner' },
    'u4': { id: 'u4', name: 'Emily Blunt', avatar: 'https://placehold.co/100?text=EB', role: 'Contributor' }
};

const discussions = [
  // Discussion 1: Active, multiple replies, verified solution
  {
    id: 'd1',
    chapter_id: 'c1', // Chapter: What is Vue?
    moduleId: 'm1', // Frontend helper
    courseId: '1',  // Frontend helper
    creator_id: 'u2',
    title: 'How does Vue compare to React performance-wise?',
    status: 'Open', // Open, Closed
    pinned: false,
    created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    participants: ['u2', 'u1', 'u3'], // Derived for UI
    messages: [
      {
        id: 'msg1',
        discussion_id: 'd1',
        user_id: 'u2',
        userName: 'Sarah Connor', // Hydrated
        userAvatar: 'https://placehold.co/100?text=SC', // Hydrated
        userRole: 'Learner', // Hydrated
        content: 'I noticed Vue uses templates while React uses JSX. I read somewhere that React "Fiber" makes it faster. Is this true for small apps?',
        created_at: new Date(Date.now() - 172800000).toISOString(),
        replies: [
          {
            id: 'msg2',
            discussion_id: 'd1',
            user_id: 'u1', // Instructor/Owner
            userName: 'Alexander G.',
            userAvatar: 'https://placehold.co/100?text=AG',
            userRole: 'Owner',
            content: 'Great question, Sarah! \n\nBoth are compiled to optimized JavaScript eventually. Vue\'s template compiler can sometimes perform static analysis optimizations (hoisting static nodes) that are harder in JSX. \n\nFor small apps, the difference is negligible. Focus on developer experience!',
            created_at: new Date(Date.now() - 160000000).toISOString(),
          },
          {
            id: 'msg3',
            discussion_id: 'd1',
            user_id: 'u3',
            userName: 'John Doe',
            userAvatar: 'https://placehold.co/100?text=JD',
            userRole: 'Learner',
            content: 'I found Vue easier to start with because of the HTML-like templates.',
            created_at: new Date(Date.now() - 86400000).toISOString(),
          }
        ]
      }
    ]
  },
  
  // Discussion 2: Pinned, Announcement style
  {
    id: 'd2',
    chapter_id: 'c1',
    moduleId: 'm1',
    courseId: '1',
    creator_id: 'u1', // Owner created
    title: '📢 Welcome to the course! Please read strictly.',
    status: 'Open',
    pinned: true,
    created_at: new Date(Date.now() - 604800000).toISOString(), // 1 week ago
    updated_at: new Date(Date.now() - 604800000).toISOString(),
    participants: ['u1'],
    messages: [
      {
         id: 'msg4',
         discussion_id: 'd2',
         user_id: 'u1',
         userName: 'Alexander G.',
         userAvatar: 'https://placehold.co/100?text=AG',
         userRole: 'Owner',
         content: 'Welcome everyone! \n\nPlease keep discussions respectful. Code snippets should be formatted. If you have a specific bug, please provide a reproduction link.',
         created_at: new Date(Date.now() - 604800000).toISOString(),
         replies: []
      }
    ]
  },

  // Discussion 3: Unanswered
  {
      id: 'd3',
      chapter_id: 'c1',
      moduleId: 'm1',
      courseId: '1',
      creator_id: 'u3',
      title: 'Setup error "command not found: vue"',
      status: 'Open',
      pinned: false,
      created_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      updated_at: new Date(Date.now() - 3600000).toISOString(),
      participants: ['u3'],
      messages: [
          {
              id: 'msg5',
              discussion_id: 'd3',
              user_id: 'u3',
              userName: 'John Doe',
              userAvatar: 'https://placehold.co/100?text=JD',
              userRole: 'Learner',
              content: 'I followed the installation guide but when I type `vue create`, it says command not found. I am on Windows.',
               created_at: new Date(Date.now() - 3600000).toISOString(),
               replies: []
          }
      ]
  },

  // Discussion 4: Closed
  {
      id: 'd4',
      chapter_id: 'c2', // Chapter: Setup Environment
      moduleId: 'm1',
      courseId: '1',
      creator_id: 'u2',
      title: 'Is this course free?',
      status: 'Closed',
      pinned: false,
      created_at: new Date(Date.now() - 1000000000).toISOString(), 
      updated_at: new Date(Date.now() - 990000000).toISOString(),
      participants: ['u2', 'u1'],
      messages: [
          {
              id: 'msg6',
              discussion_id: 'd4',
              user_id: 'u2',
              userName: 'Sarah Connor',
              userAvatar: 'https://placehold.co/100?text=SC',
              userRole: 'Learner',
              content: 'Can I share this account with my friend?',
               created_at: new Date(Date.now() - 1000000000).toISOString(),
               replies: [
                   {
                       id: 'msg7',
                       discussion_id: 'd4',
                       user_id: 'u1',
                       userName: 'Alexander G.',
                       userAvatar: 'https://placehold.co/100?text=AG',
                       userRole: 'Owner',
                       content: 'Account sharing is against the TOS. This thread is now closed.',
                       created_at: new Date(Date.now() - 990000000).toISOString(),
                   }
               ]
          }
      ]
  }
];

const state = reactive({
  discussions
});

export const mockDiscussionService = {
  // --- Chapter Context ---

  getChapterDiscussions(chapterId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let chapterDiscussions = state.discussions.filter(d => d.chapter_id === chapterId);
        
        // Fallback for visualization if empty
        if (chapterDiscussions.length === 0) {
             // Return some dummy discussions mapped to this chapter
             // We use discussion 'd1' as a template
             const template = state.discussions.find(d => d.id === 'd1');
             if (template) {
                 chapterDiscussions = [{
                     ...template,
                     id: 'd_fallback_' + Date.now(),
                     chapter_id: chapterId,
                     title: 'Example Discussion for this Chapter'
                 }];
             }
        }

        // Sort by pinned then updated_at desc
        const sorted = chapterDiscussions.sort((a, b) => {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
            return new Date(b.updated_at) - new Date(a.updated_at);
        });
        resolve(JSON.parse(JSON.stringify(sorted)));
      }, 300);
    });
  },

  createDiscussion(chapterId, moduleData, messageData) {
      // moduleData: { moduleId, courseId }
      return new Promise((resolve) => {
          setTimeout(() => {
              const now = new Date().toISOString();
              const newDiscussion = {
                  id: 'd' + Date.now(),
                  chapter_id: chapterId,
                  moduleId: moduleData.moduleId,
                  courseId: moduleData.courseId,
                  creator_id: messageData.userId,
                  title: messageData.content.substring(0, 50) + (messageData.content.length > 50 ? '...' : ''),
                  status: 'Open',
                  pinned: false,
                  created_at: now,
                  updated_at: now,
                  participants: [messageData.userId],
                  messages: [
                      {
                          id: 'msg' + Date.now(),
                          discussion_id: 'd' + Date.now(), // Will be same as parent obviously
                          user_id: messageData.userId,
                          userName: messageData.userName,
                          userAvatar: messageData.userAvatar,
                          userRole: messageData.userRole,
                          content: messageData.content,
                          created_at: now,
                          replies: []
                      }
                  ]
              };
              // Ensure immediate reactivity? No, pushing to state
              state.discussions.unshift(newDiscussion); // Add to top for mock
              resolve(newDiscussion);
          }, 400);
      });
  },

  replyToMessage(discussionId, messageId, replyData) {
      return new Promise((resolve) => {
          setTimeout(() => {
              const discussion = state.discussions.find(d => d.id === discussionId);
              if (discussion) {
                  const message = discussion.messages.find(m => m.id === messageId);
                  if (message) {
                      const now = new Date().toISOString();
                      const newReply = {
                          id: 'rep' + Date.now(),
                          discussion_id: discussionId,
                          user_id: replyData.userId,
                          userName: replyData.userName,
                          userAvatar: replyData.userAvatar,
                          userRole: replyData.userRole,
                          content: replyData.content,
                          created_at: now
                      };
                      if (!message.replies) message.replies = [];
                      message.replies.push(newReply);
                      
                      // Update discussion meta
                      discussion.updated_at = now;
                      discussion.status = 'Open'; // Re-open if it was unanswered?
                      if (!discussion.participants.includes(replyData.userId)) {
                          discussion.participants.push(replyData.userId); // In real DB this is a query
                      }
                      
                      resolve(newReply);
                  }
              }
              resolve(null);
          }, 400);
      });
  },

  // --- Management Context ---

  getAllCourseDiscussions(courseId, filters = {}) {
      return new Promise((resolve) => {
          setTimeout(() => {
              let results = state.discussions.filter(d => d.courseId === courseId);

              // Fallback: If no discussions found for this course, show the dummy discussions
              // mapped to this courseId so they appear
              if (results.length === 0) {
                  results = state.discussions.map(d => ({
                      ...d,
                      courseId: courseId
                  }));
              }

              // Apply filters
              if (filters.moduleId) {
                  results = results.filter(d => d.moduleId === filters.moduleId);
              }
              if (filters.chapterId) {
                  results = results.filter(d => d.chapter_id === filters.chapterId);
              }
              if (filters.status && filters.status !== 'All') {
                  results = results.filter(d => d.status === filters.status);
              }
              if (filters.search) {
                  const q = filters.search.toLowerCase();
                  results = results.filter(d => 
                      d.title.toLowerCase().includes(q) || 
                      d.messages.some(m => m.content.toLowerCase().includes(q))
                  );
              }

              // Sorting
              if (filters.sort === 'Newest') {
                  results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
              } else {
                  // Default: Latest Update
                  results.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
              }

              // Hydrate creator info and ensure consistent structure
              results = results.map(d => {
                  const creator = users[d.creator_id] || { name: 'Unknown', avatar: 'https://placehold.co/100?text=?', role: 'Learner' };
                  return {
                      ...d,
                      creator: creator
                  };
              });

              resolve(JSON.parse(JSON.stringify(results)));
          }, 300);
      });
  },

  togglePin(discussionId) {
      return new Promise((resolve) => {
          setTimeout(() => {
              const discussion = state.discussions.find(d => d.id === discussionId);
              if (discussion) {
                  discussion.pinned = !discussion.pinned;
                  resolve(discussion.pinned);
              }
          }, 200);
      });
  },

  toggleStatus(discussionId) {
       return new Promise((resolve) => {
          setTimeout(() => {
              const discussion = state.discussions.find(d => d.id === discussionId);
              if (discussion) {
                  discussion.status = discussion.status === 'Closed' ? 'Open' : 'Closed';
                  
                  // Add Closed Badge behavior simulation (user requested logic in view, but service reflects state)
                  discussion.updated_at = new Date().toISOString(); 
                  
                  resolve(discussion.status);
              }
          }, 200);
      });
  },

  toggleMessagePin(discussionId, messageId) {
      return new Promise((resolve) => {
          setTimeout(() => {
              const discussion = state.discussions.find(d => d.id === discussionId);
              if (discussion) {
                  // Check root
                  if (discussion.messages[0].id === messageId) {
                       discussion.messages[0].pinned = !discussion.messages[0].pinned;
                       resolve(discussion.messages[0].pinned);
                  } else {
                      // Check replies
                      const reply = discussion.messages[0].replies.find(r => r.id === messageId);
                      if (reply) {
                          reply.pinned = !reply.pinned;
                          resolve(reply.pinned);
                      }
                  }
                  resolve(false);
              }
          }, 200);
      });
  },

  deleteDiscussion(discussionId) {
      return new Promise((resolve) => {
          setTimeout(() => {
              const index = state.discussions.findIndex(d => d.id === discussionId);
              if (index !== -1) {
                  state.discussions.splice(index, 1);
                  resolve(true);
              } else {
                  resolve(false);
              }
          }, 200);
      });
  },

  updateDiscussion(discussionId, content) {
       return new Promise((resolve) => {
          setTimeout(() => {
              const discussion = state.discussions.find(d => d.id === discussionId);
              if (discussion && discussion.messages.length > 0) {
                  // Assuming editing discussion means editing the root message content
                  // OR title. For this mock, let's assume root message content update updates title too if needed contextually, 
                  // but simplest is just update root message.
                  discussion.messages[0].content = content;
                  discussion.updated_at = new Date().toISOString();
                  resolve(true);
              } else {
                  resolve(false);
              }
          }, 200);
      });
  },

  deleteMessage(discussionId, messageId) {
      return new Promise((resolve) => {
          setTimeout(() => {
              const discussion = state.discussions.find(d => d.id === discussionId);
              if (discussion) {
                  // Check if root message
                  if (discussion.messages[0].id === messageId) {
                      // Delete whole discussion if root
                      const index = state.discussions.findIndex(d => d.id === discussionId);
                      state.discussions.splice(index, 1);
                      resolve('DISCUSSION_DELETED');
                  } else {
                      // Find in replies of root message (depth 1)
                      const replyIndex = discussion.messages[0].replies.findIndex(r => r.id === messageId);
                      if (replyIndex !== -1) {
                          discussion.messages[0].replies.splice(replyIndex, 1);
                          resolve(true);
                      } else {
                           resolve(false);
                      }
                  }
              }
          }, 200);
      });
  },

  updateMessage(discussionId, messageId, content) {
      return new Promise((resolve) => {
          setTimeout(() => {
               const discussion = state.discussions.find(d => d.id === discussionId);
               if (discussion) {
                   if (discussion.messages[0].id === messageId) {
                       discussion.messages[0].content = content;
                       discussion.updated_at = new Date().toISOString();
                       resolve(true);
                   } else {
                       const reply = discussion.messages[0].replies.find(r => r.id === messageId);
                       if (reply) {
                           reply.content = content;
                           resolve(true);
                       } else {
                           resolve(false);
                       }
                   }
               }
          }, 200);
      });
  }
};
