export interface ProjectTemplate {
    id: string;
    title: string;
    description: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    technologies: string[];
    estimated_duration: string;
    learning_outcomes: string[];
    resume_impact: string;
    category: string;
}

export const projectTemplates: ProjectTemplate[] = [
    {
        id: 'web-scraper-python',
        title: 'E-commerce Web Scraper',
        description: 'Build a Python script to scrape product data (prices, ratings, names) from an e-commerce site and save it to a CSV/JSON file.',
        difficulty: 'Beginner',
        technologies: ['Python', 'BeautifulSoup', 'Requests', 'Pandas'],
        estimated_duration: '1 week',
        learning_outcomes: [
            'Understanding HTTP requests and HTML structure',
            'Data extraction and cleaning techniques',
            'File I/O operations (CSV/JSON)',
            'Basic error handling and rate limiting'
        ],
        resume_impact: 'Demonstrates ability to gather data automatically and work with external web content.',
        category: 'Data Engineering'
    },
    {
        id: 'task-manager-react',
        title: 'Task Management App',
        description: 'A React application to create, read, update, and delete (CRUD) daily tasks with local storage persistence.',
        difficulty: 'Beginner',
        technologies: ['React', 'JavaScript', 'CSS Modules', 'LocalStorage API'],
        estimated_duration: '1-2 weeks',
        learning_outcomes: [
            'React Hooks (useState, useEffect)',
            'Component-based architecture',
            'State management fundamentals',
            'Local data persistence'
        ],
        resume_impact: 'Showcases frontend fundamentals and ability to build interactive user interfaces.',
        category: 'Frontend Development'
    },
    {
        id: 'weather-dashboard-api',
        title: 'Weather Dashboard',
        description: 'Create a dashboard that fetches real-time weather data for searched cities using a public API (like OpenWeatherMap).',
        difficulty: 'Intermediate',
        technologies: ['React', 'Axios', 'Charts.js', 'OpenWeatherMap API'],
        estimated_duration: '2 weeks',
        learning_outcomes: [
            'Asynchronous data fetching with APIs',
            'Data visualization basics',
            'Handling loading and error states',
            'Environment variable management'
        ],
        resume_impact: 'Proves capability to integrate third-party APIs and visualize data effectively.',
        category: 'Frontend Development'
    },
    {
        id: 'blog-api-node',
        title: 'RESTful Blog API',
        description: 'Backend API for a blogging platform supporting user authentication, post creation, and comments.',
        difficulty: 'Intermediate',
        technologies: ['Node.js', 'Express', 'MongoDB', 'JWT Auth'],
        estimated_duration: '2-3 weeks',
        learning_outcomes: [
            'REST API design principles',
            'Database modeling with Mongoose',
            'Authentication and Authorization (JWT)',
            'Input validation and error handling'
        ],
        resume_impact: 'Highlights backend skills, security awareness, and database management.',
        category: 'Backend Development'
    },
    {
        id: 'chat-app-socketio',
        title: 'Real-time Chat Application',
        description: 'A messaging app allowing multiple users to chat in real-time in different rooms.',
        difficulty: 'Advanced',
        technologies: ['Node.js', 'Socket.io', 'React', 'Redis'],
        estimated_duration: '3-4 weeks',
        learning_outcomes: [
            'Real-time bi-directional communication',
            'WebSockets protocols',
            'Event-driven programming',
            'Scalable state management'
        ],
        resume_impact: 'Demonstrates knowledge of complex, real-time systems and event-driven architecture.',
        category: 'Full Stack'
    },
    {
        id: 'portfolio-website-nextjs',
        title: 'Developer Portfolio',
        description: 'A personal portfolio website to showcase your projects, resume, and skills with a modern design.',
        difficulty: 'Beginner',
        technologies: ['Next.js', 'Tailwind CSS', 'Framer Motion'],
        estimated_duration: '1 week',
        learning_outcomes: [
            'Server-side rendering understanding',
            'Responsive web design',
            'Animation integration',
            'Deployment to Vercel/Netlify'
        ],
        resume_impact: 'Essential for job hunting; shows attention to design and self-presentation.',
        category: 'Frontend Development'
    },
    {
        id: 'ml-image-classifier',
        title: 'Image Classifier Model',
        description: 'Train a basic machine learning model to classify images (e.g., cats vs dogs) and deploy it as a simple web app.',
        difficulty: 'Advanced',
        technologies: ['Python', 'TensorFlow/PyTorch', 'Flask', 'HTML/CSS'],
        estimated_duration: '3-4 weeks',
        learning_outcomes: [
            'Basics of Neural Networks',
            'Model training and evaluation',
            'Model deployment strategies',
            'Python for Data Science'
        ],
        resume_impact: 'Shows ability to bridge the gap between Machine Learning and Web Development.',
        category: 'Machine Learning'
    },
    {
        id: 'expense-tracker-fullstack',
        title: 'Personal Finance Tracker',
        description: 'Full-stack application to track income and expenses with visual reports and category breakdowns.',
        difficulty: 'Intermediate',
        technologies: ['MERN Stack (MongoDB, Express, React, Node)', 'Recharts'],
        estimated_duration: '3 weeks',
        learning_outcomes: [
            'Full CRUD operations',
            'Complex database queries (Aggregation)',
            'Financial data visualization',
            'Secure user data handling'
        ],
        resume_impact: 'Strong full-stack project demonstrating end-to-end application development.',
        category: 'Full Stack'
    }
];

export const getAllCategories = (): string[] => {
    const categories = new Set(projectTemplates.map(t => t.category));
    return Array.from(categories).sort();
};

export const searchTemplates = (query: string): ProjectTemplate[] => {
    const lowerQuery = query.toLowerCase();
    return projectTemplates.filter(template =>
        template.title.toLowerCase().includes(lowerQuery) ||
        template.description.toLowerCase().includes(lowerQuery) ||
        template.technologies.some(tech => tech.toLowerCase().includes(lowerQuery)) ||
        template.category.toLowerCase().includes(lowerQuery)
    );
};
