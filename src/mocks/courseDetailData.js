export const courses = [
  {
    id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    title: 'Introduction to Golang',
    description: 'Master the fundamentals of Go programming language. From basic syntax to concurrency, build robust and efficient software.',
    longDescription: `
      <h2>About this course</h2>
      <p>Go, also known as Golang, is a statically typed, compiled programming language designed at Google. It is syntactically similar to C, but with memory safety, garbage collection, structural typing, and CSP-style concurrency.</p>
      
      <p>In this course, you will learn:</p>
      <ul>
        <li>Setting up the Go environment</li>
        <li>Basic syntax, variables, and data types</li>
        <li>Control structures and functions</li>
        <li>Pointers, Structs, and Interfaces</li>
        <li>Concurrency with Goroutines and Channels</li>
      </ul>
      
      <p>This course is designed for beginners with some programming experience who want to expand their skillset to include backend development with Go.</p>
    `,
    thumbnail: 'https://images.unsplash.com/photo-1623525700760-b0ea6f04d9a5?q=80&w=2670&auto=format&fit=crop',
    role: 'Owner', // or 'Learner', 'None'
    owner: {
      name: 'John Doe',
      avatar: 'https://i.pravatar.cc/150?u=john',
      role: 'Senior Backend Engineer'
    },
    stats: {
      modules: 4,
      chapters: 24,
      contributors: 3
    },
    contributors: [
      { name: 'Jane Smith', role: 'Contributor', avatar: 'https://i.pravatar.cc/150?u=jane' },
      { name: 'Bob Wilson', role: 'Reviewer', avatar: 'https://i.pravatar.cc/150?u=bob' },
       { name: 'Alice Jones', role: 'Content Creator', avatar: 'https://i.pravatar.cc/150?u=alice' }
    ],
    modules: [
      {
        id: 'a1b2c3d4-e5f6-4789-8012-345678901234',
        title: 'Module 1: Getting Started',
        description: 'Installation and "Hello World"',
        chaptersCount: 3,
        chapters: [
          { id: 'c1-m1-ch1', title: 'Installing Go', order: 1, isFree: true },
          { id: 'c1-m1-ch2', title: 'Your First Go Program', order: 2, isFree: true },
          { id: 'c1-m1-ch3', title: 'Go Workspace', order: 3, isFree: false }
        ]
      },
      {
        id: 'b2c3d4e5-f6a7-4890-1234-567890123456',
        title: 'Module 2: Basics',
        description: 'Variables, Types, and Constants',
        chaptersCount: 5,
        chapters: []
      },
        {
        id: 'c3d4e5f6-a7b8-4901-2345-678901234567',
        title: 'Module 3: Control Structures',
        description: 'If, For, Switch',
        chaptersCount: 4,
        chapters: []
      },
       {
        id: 'd4e5f6a7-b8c9-5012-3456-789012345678',
        title: 'Module 4: Functions',
        description: 'Functions, Methods, Interfaces',
        chaptersCount: 12,
        chapters: []
      }
    ]
  },
  {
    id: 'c2-uuid-placeholder',
    title: 'Advanced Vue.js Patterns',
    // ... minimal data for others
    modules: []
  }
];

export const getCourseById = (id) => courses.find(c => c.id === id);
export const getModuleById = (moduleId) => {
    for (const course of courses) {
        const module = course.modules?.find(m => m.id === moduleId);
        if (module) return { module, course };
    }
    return null;
};
export const getChapterById = (chapterId) => {
     for (const course of courses) {
        if(course.modules) {
             for (const module of course.modules) {
                 const chapter = module.chapters?.find(c => c.id === chapterId);
                 if (chapter) return { chapter, module, course };
             }
        }
    }
    return null;
}
