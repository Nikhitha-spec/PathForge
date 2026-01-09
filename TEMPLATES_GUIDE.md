# Templates Guide - PathForge

Complete guide to all templates in the PathForge application for project ideas and learning roadmaps.

---

## 📋 Overview

PathForge includes two types of templates:

1. **Project Templates** - Pre-built project ideas for different skill levels
2. **Roadmap Templates** - Pre-defined learning paths for career roles

---

## 🎯 Project Templates

Project templates are available in the **Projects** section of the frontend. They help users quickly start projects.

### Location
- **Frontend:** `/frontend/src/lib/projectTemplates.ts`
- **Page:** `http://localhost:3000/projects` → Templates tab

### Template Structure

```typescript
{
  id: string;              // Unique identifier
  title: string;           // Project name
  description: string;     // What the project teaches
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  technologies: string[];  // Tech stack
  estimated_duration: string;  // Time needed
  learning_outcomes: string[];  // Skills gained
  resume_impact: string;   // Why it matters for resume
  category: string;        // Project category
}
```

### All Project Templates (17 Total)

#### 🟢 Beginner Level (4 Projects)

1. **Todo Application**
   - **ID:** `todo-app`
   - **Duration:** 2-3 weeks
   - **Tech:** JavaScript, HTML, CSS, React
   - **Outcomes:** State management, component structure, event handling
   - **Resume Impact:** Demonstrates UI/UX understanding

2. **Personal Portfolio Website**
   - **ID:** `portfolio-site`
   - **Duration:** 2-3 weeks
   - **Tech:** HTML, CSS, JavaScript, Responsive Design
   - **Outcomes:** Responsive design, CSS flexbox/grid, SEO
   - **Resume Impact:** Online presence and design skills

3. **Weather Application**
   - **ID:** `weather-app`
   - **Duration:** 2-3 weeks
   - **Tech:** JavaScript, React, APIs, CSS
   - **Outcomes:** API integration, async/await, geolocation
   - **Resume Impact:** Real-world API consumption

4. **Web Scraper with Python**
   - **ID:** `python-web-scraper`
   - **Duration:** 2-3 weeks
   - **Tech:** Python, BeautifulSoup, Requests, SQLite
   - **Outcomes:** HTTP requests, HTML parsing, data extraction
   - **Resume Impact:** Python proficiency and data extraction

#### 🟡 Intermediate Level (5 Projects)

5. **E-Commerce Store**
   - **ID:** `ecommerce-store`
   - **Duration:** 4-6 weeks
   - **Tech:** React, Node.js, MongoDB, Stripe
   - **Outcomes:** Full-stack dev, database design, payment processing
   - **Resume Impact:** Complete project ownership, e-commerce expertise

6. **Data Analytics Dashboard**
   - **ID:** `data-dashboard`
   - **Duration:** 3-4 weeks
   - **Tech:** React, D3.js, Chart.js, Python, APIs
   - **Outcomes:** Data visualization, state management, performance
   - **Resume Impact:** Data handling and visualization expertise

7. **Social Media App**
   - **ID:** `social-network`
   - **Duration:** 5-7 weeks
   - **Tech:** React, Node.js, MongoDB, WebSockets, JWT
   - **Outcomes:** Real-time communication, authentication, WebSockets
   - **Resume Impact:** Complex features and scalability

8. **Machine Learning Classifier**
   - **ID:** `ml-classifier`
   - **Duration:** 3-4 weeks
   - **Tech:** Python, Scikit-learn, Pandas, Matplotlib, Jupyter
   - **Outcomes:** ML concepts, data preprocessing, model evaluation
   - **Resume Impact:** ML fundamentals and data science skills

#### 🔴 Advanced Level (4+ Projects)

9. **AI-Powered Chatbot**
   - **ID:** `ai-chatbot`
   - **Duration:** 6-8 weeks
   - **Tech:** Python, TensorFlow, NLP, FastAPI, React
   - **Outcomes:** NLP, deep learning, model training, deployment
   - **Resume Impact:** Advanced AI/ML expertise

10. **Real-Time Collaboration Tool**
    - **ID:** `real-time-collab`
    - **Duration:** 6-8 weeks
    - **Tech:** React, Node.js, WebSockets, MongoDB, CRDT
    - **Outcomes:** Real-time sync, conflict resolution, scalability
    - **Resume Impact:** Advanced system design expertise

11. **Cloud Infrastructure Manager**
    - **ID:** `cloud-platform`
    - **Duration:** 8-10 weeks
    - **Tech:** AWS, Kubernetes, Python, React, PostgreSQL
    - **Outcomes:** Cloud architecture, DevOps, infrastructure as code
    - **Resume Impact:** DevOps and cloud engineering expertise

12. **Blockchain DApp**
    - **ID:** `blockchain-app`
    - **Duration:** 6-8 weeks
    - **Tech:** Solidity, Web3.js, React, Ethereum, Hardhat
    - **Outcomes:** Smart contracts, blockchain fundamentals, DeFi
    - **Resume Impact:** Blockchain expertise and emerging tech

### Project Template Functions

```typescript
// Get templates by difficulty
getTemplatesByDifficulty('beginner')    // Returns all beginner projects
getTemplatesByDifficulty('intermediate')
getTemplatesByDifficulty('advanced')

// Get templates by category
getTemplatesByCategory('Web Development')
getTemplatesByCategory('Full Stack Development')
getTemplatesByCategory('Data Science')
getTemplatesByCategory('AI/Machine Learning')
getTemplatesByCategory('DevOps/Infrastructure')
getTemplatesByCategory('Blockchain Development')
getTemplatesByCategory('Python Development')

// Get all categories
getAllCategories()  // Returns unique category names

// Search templates
searchTemplates('react')      // Searches title, description, tech, category
searchTemplates('dashboard')
```

### Categories Available

1. **Web Development** - Frontend projects
2. **Python Development** - Python-specific projects
3. **Full Stack Development** - Backend + frontend
4. **Data Science** - ML and data analysis
5. **AI/Machine Learning** - Advanced AI projects
6. **DevOps/Infrastructure** - Cloud and infrastructure
7. **Blockchain Development** - Web3 and blockchain

---

## 🎓 Roadmap Templates

Pre-defined learning roadmaps for popular technologies and career paths.

### Location
- **Backend:** `/backend/data/roadmap_templates.py`
- **Seeding:** `/backend/scripts/seed_templates.py`

### Template Structure

```python
{
    "title": "Career/Technology Path",
    "description": "What this roadmap teaches",
    "category": "category_name",
    "difficulty": "beginner|intermediate|advanced",
    "estimated_weeks": 12,
    "modules": [
        {
            "title": "Week 1-2: Topic",
            "description": "What you'll learn",
            "order": 0,
            "resources": [
                {
                    "title": "Resource name",
                    "type": "video|article|exercise|course",
                    "url": "https://...",
                    "estimated_minutes": 60
                }
            ]
        }
    ]
}
```

### Available Roadmap Templates

#### Cloud & DevOps
1. **AWS Cloud Practitioner**
   - Duration: 8 weeks
   - Difficulty: Beginner
   - Topics: EC2, S3, VPC, IAM, RDS, DynamoDB
   - Resources: Videos, articles, hands-on exercises

2. **Kubernetes for Beginners**
   - Duration: 10 weeks
   - Topics: Container orchestration, deployments, services
   - Resources: Tutorials and labs

#### Computer Science
3. **Data Structures & Algorithms Mastery**
   - Duration: 12 weeks
   - Difficulty: Intermediate
   - Topics: Arrays, Linked Lists, Stacks, Queues, Trees, Graphs
   - Resources: LeetCode problems, practice exercises

#### Full Stack Development
4. **MERN Stack Complete**
   - Topics: MongoDB, Express, React, Node.js
   - Resources: Tutorials, project builds

5. **Next.js & Modern Frontend**
   - Topics: Server-side rendering, static generation, API routes
   - Resources: Documentation, examples

#### Backend Development
6. **Python Backend Development**
   - Topics: FastAPI, databases, authentication, APIs

7. **Node.js & Express Mastery**
   - Topics: Middleware, routing, databases, authentication

#### Machine Learning
8. **TensorFlow & Deep Learning**
   - Duration: 12+ weeks
   - Topics: Neural networks, CNNs, RNNs, transformers
   - Resources: Courses, Kaggle competitions

9. **Natural Language Processing**
   - Topics: Text processing, embeddings, transformers, LLMs
   - Resources: Papers, tutorials, datasets

### Seeding Roadmap Templates

```powershell
# Seed roadmap templates to database
python scripts/seed_templates.py
```

This populates the `roadmaps_templates` collection in MongoDB.

---

## 🔍 Using Templates in Frontend

### Viewing Templates

**Location:** `http://localhost:3000/projects` → **Templates Tab**

Features:
- ✅ Browse all templates
- ✅ Filter by category
- ✅ Filter by difficulty
- ✅ Search by title, tech, or description
- ✅ Click "Use Template" to start a project

### Using a Template

```typescript
// From projects page
const useTemplate = (template: ProjectTemplate) => {
  // Form gets populated with template data
  setProjects([template]);
  setActiveTab('generate');
  setSuccess('Template applied!');
};
```

### Filtering Templates

```typescript
// Search by keyword
getFilteredTemplates('react')  // Returns all React projects

// Filter by category and search
const filtered = projectTemplates
  .filter(t => t.category === 'Full Stack Development')
  .filter(t => t.difficulty === 'beginner')
```

---

## 📝 Adding New Templates

### Add Project Template

Edit `/frontend/src/lib/projectTemplates.ts`:

```typescript
export const projectTemplates: ProjectTemplate[] = [
  // ... existing templates ...
  
  // Add new template
  {
    id: 'new-project-id',
    title: 'New Project Title',
    description: 'Description of what the project teaches',
    difficulty: 'intermediate',
    technologies: ['Tech1', 'Tech2', 'Tech3'],
    estimated_duration: '3-4 weeks',
    learning_outcomes: [
      'Outcome 1',
      'Outcome 2',
      'Outcome 3'
    ],
    resume_impact: 'Why this matters for resume',
    category: 'Existing or New Category'
  }
];
```

Then update the category functions if it's a new category.

### Add Roadmap Template

Edit `/backend/data/roadmap_templates.py`:

```python
ROADMAP_TEMPLATES = [
    # ... existing templates ...
    
    {
        "title": "New Roadmap Title",
        "description": "Description",
        "category": "category_name",
        "difficulty": "intermediate",
        "estimated_weeks": 12,
        "modules": [
            {
                "title": "Week 1-2: Topic",
                "description": "Description",
                "order": 0,
                "resources": [
                    {
                        "title": "Resource",
                        "type": "video",
                        "url": "https://...",
                        "estimated_minutes": 60
                    }
                ]
            }
        ]
    }
]
```

Then seed:

```powershell
python scripts/seed_templates.py
```

---

## 📊 Template Statistics

### Project Templates
- **Total:** 17 templates
- **Beginner:** 4 projects
- **Intermediate:** 5 projects
- **Advanced:** 8 projects
- **Categories:** 7 unique categories

### Roadmap Templates
- **Total:** 9+ pre-built roadmaps
- **Duration Range:** 8-12 weeks average
- **Modules:** 100+ learning modules
- **Resources:** 300+ curated resources

---

## 🚀 Frontend Implementation

### Projects Page Structure

```
/projects
├── 📑 Generate Tab
│   └── AI generates custom projects
├── 💾 Saved Tab
│   └── User's saved projects
└── 📚 Templates Tab
    ├── Search bar
    ├── Category filter
    ├── Difficulty filter
    └── Template cards (17 templates)
```

### Template Card Features

Each template card shows:
- 🎯 Title and description
- 📊 Difficulty badge (color-coded)
- 🛠️ Technology stack
- ⏱️ Estimated duration
- 📚 Learning outcomes
- 💼 Resume impact
- 🚀 "Use Template" button

---

## 🔗 API Integration

### Get Saved Projects

```typescript
const response = await api.projects.getSaved();
// Returns array of ProjectIdea objects
```

### Save Project

```typescript
await api.projects.saveProject({
  title: 'Project Title',
  description: 'Description',
  difficulty: 'intermediate',
  technologies: ['React', 'Node.js'],
  estimated_duration: '4-6 weeks',
  learning_outcomes: ['Outcome 1', 'Outcome 2'],
  resume_impact: 'Impact description'
});
```

### Delete Project

```typescript
await api.projects.deleteProject(projectId);
```

---

## 💡 Best Practices

### Using Templates Effectively

1. **Start with Beginner Projects** - Build foundation skills
2. **Progress to Intermediate** - Apply multiple technologies
3. **Build Advanced Projects** - Demonstrate expertise
4. **Combine Multiple Roadmaps** - Cross-skill learning
5. **Save and Track Progress** - Monitor learning journey

### For Instructors/Admins

1. **Customize Templates** - Add institution-specific projects
2. **Create Learning Paths** - Combine roadmaps strategically
3. **Update Resources** - Keep links and content fresh
4. **Track Usage** - Monitor which templates are popular
5. **Gather Feedback** - Improve templates based on user input

---

## ❓ FAQ

**Q: Can I modify templates?**
A: Yes, edit the source files and templates will update globally.

**Q: How do I suggest a new template?**
A: Edit the respective template file and seed it to database.

**Q: Are templates AI-generated?**
A: Project templates are pre-built. Roadmaps can be AI-generated or pre-defined.

**Q: Can users create custom templates?**
A: Users can save projects as templates for personal use.

**Q: How often are templates updated?**
A: You can update anytime by editing the files and reseeding.

---

## 📚 Related Files

| File | Purpose |
|------|---------|
| `/frontend/src/lib/projectTemplates.ts` | Project templates data |
| `/frontend/src/app/projects/page.tsx` | Projects UI page |
| `/backend/data/roadmap_templates.py` | Roadmap templates data |
| `/backend/scripts/seed_templates.py` | Seeding script |
| `/frontend/src/lib/api.ts` | API integration |

---

## 🎓 Next Steps

1. ✅ View templates at `/projects`
2. ✅ Use a template to start a project
3. ✅ Save projects for later
4. ✅ Explore different difficulty levels
5. ✅ Add custom templates if needed
