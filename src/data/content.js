// All copy here is drawn from the CV. Nothing is invented: no awards, jobs or results beyond it.

export const links = {
  github: 'https://github.com/Foysal-001',
  linkedin: 'https://www.linkedin.com/in/md-foysal-ferdous-14753a292/',
  codeforces: 'https://codeforces.com/profile/GRIDFALL___',
  email: 'md.foysal.ferdous@g.bracu.ac.bd',
}

export const projects = [
  {
    id: 'buildmypc',
    name: 'BuildMyPC',
    kind: 'Team project',
    tagline: 'PC builder and compatibility checker',
    overview:
      'A web platform for configuring PC builds, comparing components and discovering products, with a product management side built on Laravel.',
    problem:
      'Choosing PC parts means juggling many components, prices and compatibility rules at once. BuildMyPC puts configuration, comparison and product discovery in one place.',
    tech: ['PHP', 'Laravel', 'SQLite', 'Bootstrap'],
    features: [
      'PC configuration, component comparison and product discovery',
      'Wishlist and product price-alert features',
      'Analytics dashboard with platform statistics and PDF report generation',
      'Community blog with commenting and replies',
    ],
    shots: ['Build configurator', 'Wishlist and price alerts', 'Analytics dashboard'],
    repo: { label: 'GitHub repository', url: 'https://github.com/rdsarah/buildmypc' },
  },
  {
    id: 'studybuddy',
    name: 'Study Buddy',
    kind: 'Team project',
    tagline: 'Collaborative study group platform',
    overview:
      'An academic collaboration platform that helps students form and join study groups around their courses.',
    problem:
      'Finding people to study with is informal and scattered. Study Buddy lets students create groups, search by course, schedule sessions and request to join.',
    tech: ['PHP', 'HTML', 'CSS', 'MySQL'],
    features: [
      'Group creation and course-based search',
      'Session scheduling and join requests',
      'Group management with membership approval',
      'User activity leaderboard',
    ],
    shots: ['Group search by course', 'Scheduling', 'Membership requests'],
    repo: { label: 'GitHub repository', url: 'https://github.com/Foysal-001/Bracu_370_Project_StudyBuddy' },
  },
  {
    id: 'os',
    name: 'Operating Systems',
    kind: 'Solo project',
    tagline: 'File system and storage management',
    overview:
      'An independently developed Operating Systems course project exploring file-system concepts and storage management.',
    problem:
      'File systems are easy to read about and easier to understand once built. This project works through how files and storage are organised and managed.',
    tech: ['File-system concepts', 'Storage management', 'Systems programming'],
    features: [
      'Developed independently for the BRACU CSE321 Operating Systems course',
      'Focus on file-system structure and storage management',
      'Full source and notes are in the repository',
    ],
    shots: ['Project structure', 'Storage layout', 'Program output'],
    repo: {
      label: 'GitHub repository',
      url: 'https://github.com/Foysal-001/BRACU_CSE321_Operating_Systems/tree/main/Project',
    },
  },
  {
    id: 'fireline',
    name: 'FIRELINE 2.0',
    kind: 'Academic project',
    tagline: 'Warehouse firefighting and rescue game',
    overview:
      'A 3D game set in a burning warehouse where the player rescues civilians, suppresses fire and manages a limited water supply.',
    problem:
      'A game where fire keeps growing forces constant trade-offs: rescue first or fight the flames, and when to go back to refill.',
    tech: ['Python', 'OpenGL'],
    features: [
      'Civilian rescue, fire suppression and water resource management',
      'Sprinting, collision detection, refill stations and multiple hose modes',
      'Health, radar and upgrades',
      'Dynamic fire growth and spreading, with randomised mission conditions',
      'First-person and third-person gameplay',
    ],
    shots: ['Warehouse scene', 'Hose and radar HUD', 'Fire spread'],
    repo: { label: 'Project demonstration video', url: 'https://youtu.be/jzBzecriFA8' },
  },
]

export const research = {
  title:
    'Evaluating Prediction Consistency, Visual Grounding, and Object Hallucination Across Question Formulations in Vision-Language Models',
  status: 'Ongoing pre-thesis research. There are no experimental results yet.',
  question:
    'When the same question about an image is worded in different ways, does a vision-language model give consistent answers, stay grounded in what is visible, and avoid describing objects that are not there?',
  motivation: [
    'Vision-language models answer questions about images, but their answers can shift when only the phrasing of the question changes.',
    'Models can also mention objects that are absent from the image. Looking at consistency, grounding and hallucination together, across question formulations, is the angle this thesis direction takes.',
  ],
  progress: [
    'Reading research literature in Computer Vision and Vision-Language Models',
    'Studying existing approaches to visual understanding and multimodal learning',
    'Building foundations in machine learning, deep learning and mathematical methods',
    'Learning research methodology and experimental design',
  ],
  axes: ['Prediction consistency', 'Visual grounding', 'Object hallucination'],
}

export const skills = [
  { group: 'Programming', items: ['Python', 'C'] },
  { group: 'Web', items: ['PHP', 'Laravel', 'HTML', 'CSS', 'Bootstrap'] },
  { group: 'Data', items: ['SQL', 'SQLite', 'MySQL'] },
  { group: 'Intelligent systems', items: ['Machine Learning', 'NLP', 'Computer Vision'] },
  { group: 'Libraries and graphics', items: ['NumPy', 'Pandas', 'Python OpenGL'] },
  { group: 'Tools', items: ['Git', 'GitHub'] },
]

export const about = {
  education: [
    { what: 'BSc in Computer Science, BRAC University', when: 'Expected 2027' },
    { what: 'HSC, Khulna Public College', when: '2022, GPA 5.00' },
    { what: 'SSC, Bangladesh Noubahini School and College', when: '2020, GPA 5.00' },
  ],
  recognition: [
    'HSC General Scholarship for academic performance',
    'BRAC University Admission Scholarship (25% tuition waiver)',
  ],
  coursework: [
    'Data Structures and Algorithms',
    'Object-Oriented Programming',
    'Database Systems',
    'Operating Systems',
    'Linear Algebra',
    'Artificial Intelligence',
    'Image Processing',
    'Natural Language Processing',
    'Theory of Computation',
  ],
  languages: 'Bangla (native), English (proficient)',
  cp: 'Codeforces, maximum rating 1173',
}

// Order here is the order along the spiral.
export const panels = [
  { id: 'intro', kind: 'intro', title: 'Md. Foysal Ferdous', label: 'Introduction', sub: 'Computer Science, BRAC University', seed: 11, hue: 'teal' },
  { id: 'projects', kind: 'projects', title: 'Projects', label: 'Selected work', sub: 'Things I have built and explored', seed: 23, hue: 'sky' },
  { id: 'research', kind: 'research', title: 'Research', label: 'Ongoing pre-thesis', sub: 'Vision-language models', seed: 37, hue: 'rose' },
  { id: 'skills', kind: 'skills', title: 'Skills', label: 'Toolkit', sub: 'Code, data and intelligent systems', seed: 41, hue: 'violet' },
  { id: 'about', kind: 'about', title: 'About', label: 'Background', sub: 'Dhaka, class of 2027', seed: 59, hue: 'teal' },
  { id: 'contact', kind: 'contact', title: 'Contact', label: 'Say hello', sub: 'GitHub, LinkedIn, email', seed: 73, hue: 'brass' },
]

export const hueColor = { teal: '#5fd0bf', brass: '#e2bd7e', rose: '#ee7ea6', ember: '#ee7a58', mint: '#9ce6b8', sky: '#68b9ec', violet: '#a47cff' }
