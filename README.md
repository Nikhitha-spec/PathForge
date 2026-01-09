# PathForge
**AI-forged learning roadmaps to your career**

PathForge is an AI-powered learning platform that helps students and fresh graduates build career-ready skills through personalized, deadline-based learning roadmaps.

## Features
- 🎯 Personalized learning roadmaps based on career goals
- 📄 Resume analysis and skill extraction
- 🤖 AI-powered skill gap analysis
- ⏰ Deadline-based resource scheduling
- 📊 Real-time progress tracking
- ✅ Sequential resource unlocking
- 📈 Module completion summaries

## Technology Stack

### Frontend
- **Framework:** Next.js 16+ with TypeScript
- **Styling:** Bootstrap & React Bootstrap
- **Authentication:** JWT with MongoDB
- **HTTP Client:** Axios
- **Icons:** React Icons

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **Database:** MongoDB with Motor (async driver)
- **AI Integration:** OpenAI GPT, LangChain, Groq
- **Resume Parsing:** PyPDF2, python-docx, LangChain
- **File Storage:** GridFS (MongoDB)
- **Authentication:** JWT (python-jose), bcrypt

## Project Structure
```
pathforge/
├── frontend/              # Vite + React application
│   ├── src/              # Source code
│   │   ├── main.jsx      # Entry point
│   │   ├── App.jsx       # Main component
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── contexts/     # React contexts
│   │   ├── lib/          # Utilities and configurations
│   │   └── assets/       # Static assets
│   ├── public/           # Public static files
│   ├── vite.config.js    # Vite configuration
│   └── package.json
│
├── backend/              # FastAPI application
│   ├── app/             # Main application source
│   │   ├── main.py      # Application entry point
│   │   ├── api/         # API route definitions
│   │   ├── models/      # Database models/schemas
│   │   ├── services/    # Business logic
│   │   ├── core/        # Core (database, middleware)
│   │   ├── config/      # Configuration
│   │   └── utils/       # Helper functions
│   └── requirements.txt
│
└── docs/                # Documentation
```

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- MongoDB Atlas account
- Firebase project
- OpenAI API key

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local
# Configure environment variables
npm run dev
```

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Configure environment variables
uvicorn main:app --reload
```

## Environment Variables

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend (.env)
```
MONGODB_URL=mongodb://localhost:27017/
DATABASE_NAME=pathforge
OPENAI_API_KEY=your_openai_api_key
JWT_SECRET_KEY=your_secret_key_for_jwt_tokens
CORS_ORIGINS=http://localhost:3000
```

## Development

### Backend Status: ✅ COMPLETE
The FastAPI backend is fully implemented with all PRD requirements.

See [BACKEND_SUMMARY.md](BACKEND_SUMMARY.md) for complete details.

### Frontend Status: 🔜 COMING NEXT
Next.js frontend development will begin after backend testing.

### Running Tests
```bash
# Frontend
cd frontend && npm test

# Backend
cd backend && pytest
```

### Building for Production
```bash
# Frontend
cd frontend && npm run build

# Backend
cd backend && pip install -r requirements.txt
```

## API Documentation
Once the backend is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Core User Flow
1. User registers with email and password OR logs in
2. JWT token is generated and stored locally
3. Uploads resume OR answers basic questions
4. AI analyzes current skills
5. System identifies skill gaps for target role
6. Deadline-based roadmap is generated
7. Resources are unlocked sequentially
8. User completes or skips resources
9. Progress is tracked in real-time
10. Module summaries are displayed upon completion

## Future Enhancements
- AI Mentor Chatbot
- AI Project Generator
- Trending Skills Analyzer

## License
MIT License

## Contributors
- Your Team

---
Built with ❤️ for students worldwide
