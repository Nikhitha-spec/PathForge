# Static Data & Seed Commands Guide

This guide shows you how to use the static data setup and seed commands in PathForge.

## Overview

The project uses **static data** and **seed scripts** to initialize the database with:
- Career roles (Full Stack, Frontend, Backend, etc.)
- Skills (Programming languages, frameworks, tools)
- Admin user
- Test data

---

## 1. Seed Database with Initial Data

### Command
```powershell
# From backend directory
python scripts/seed_data.py
```

### What It Does
- ✅ Inserts 12+ career roles with required/recommended skills
- ✅ Inserts 10+ base skills (Python, JavaScript, React, etc.)
- ✅ Creates admin user (admin@pathforge.com)
- ✅ Uses upsert logic to update existing records

### Example Output
```
🌱 Starting database seeding...
✓ Updated/inserted 12 career roles
⊘ Skills already exist (10 found)
⊘ Admin user already exists
✅ Database seeding completed successfully!
```

---

## 2. Make a User Admin

### Command
```powershell
python make_admin.py <email>
```

### Examples
```powershell
# Make a specific user admin
python make_admin.py john@example.com

# Make yourself admin
python make_admin.py yourname@email.com
```

### What It Does
- Updates user role from "student" to "admin"
- Grants access to admin endpoints
- Prints user ID and confirmation

### Example Output
```
✅ User 'john@example.com' is now an admin!
   User ID: 507f1f77bcf86cd799439011
   Name: John Doe
```

---

## 3. Check Database Content

### Command
```powershell
python check_roadmap.py
```

### What It Shows
- Total number of roadmaps
- Sample roadmap details:
  - User ID
  - Target role
  - Number of modules
  - Progress percentage
- First module info
- Resource details
- First 3 resource URLs

### Example Output
```
Total roadmaps in DB: 5

Sample roadmap ID: 507f1f77bcf86cd799439012
User ID: user123
Target Role: Full Stack Developer
Modules: 8
Progress: 45%

First module:
  Title: JavaScript Fundamentals
  Week number: 1
  Resources: 5

First resource:
  Title: Complete JavaScript Course
  URL: https://www.udemy.com/course/javascript
  Status: in_progress
  Time spent: 3600
  Opened at: 2026-01-01T10:30:00
```

---

## 4. Other Utility Scripts

### check_gridfs.py
```powershell
python check_gridfs.py
```
- Lists all files stored in GridFS
- Shows resume metadata
- Useful for debugging file storage issues

### list_users.py
```powershell
python list_users.py
```
- Displays all registered users
- Shows their roles, skills, and profiles
- Useful for user management

---

## 5. Static Data Structure

### Career Roles (in `seed_data.py`)

```python
{
    "title": "Full Stack Developer",
    "description": "Develops both frontend and backend",
    "required_skills": ["HTML", "CSS", "JavaScript", "React", "Node.js", ...],
    "recommended_skills": ["TypeScript", "Docker", "AWS"],
    "average_learning_hours": 200,
    "difficulty_level": "intermediate"
}
```

**Available Roles:**
1. Full Stack Developer
2. Frontend Developer
3. Backend Developer
4. Data Scientist
5. DevOps Engineer
6. Mobile App Developer
7. AWS Cloud Engineer
8. Software Engineer (DSA Focus)
9. Machine Learning Engineer
10. Cybersecurity Specialist
11. Blockchain Developer
12. And more...

### Skills (in `seed_data.py`)

```python
{
    "name": "Python",
    "category": "programming",
    "description": "High-level programming language"
}
```

**Categories:**
- `programming` - Languages (Python, JavaScript, Java)
- `framework` - Frameworks (React, Node.js, Django)
- `tool` - Tools (Docker, Git, AWS)
- `soft-skill` - Soft skills (Problem Solving, Communication)

---

## 6. Setup Workflow

### First Time Setup
```powershell
# 1. Navigate to backend
cd backend

# 2. Activate virtual environment
.\venv\scripts\Activate.ps1

# 3. Install dependencies
pip install -r requirements.txt

# 4. Set up .env file
cp .env.example .env
# Edit .env with your MongoDB URL and API keys

# 5. Seed database
python scripts/seed_data.py

# 6. Make yourself admin (optional)
python make_admin.py your@email.com

# 7. Start server
python main.py
# or
uvicorn main:app --reload
```

---

## 7. Complete Seed Data in Code

### Location
- **File:** `backend/scripts/seed_data.py`
- **Size:** 243 lines
- **Data:** 12 career roles, 10+ skills, 1 admin user

### Key Functions
```python
async def seed_database():
    # Connects to MongoDB
    # Seeds career roles (with upsert)
    # Seeds skills
    # Seeds admin user
```

### Environment Variables Required
```
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=pathforge
```

---

## 8. Development Commands

### Full Setup (Fresh Start)
```powershell
# Backend setup
cd backend
python -m venv venv
.\venv\scripts\Activate.ps1
pip install -r requirements.txt
python scripts/seed_data.py

# Frontend setup
cd ../frontend
npm install
npm run dev
```

### Run Server with Seeds
```powershell
# Terminal 1 - Backend
cd backend
.\venv\scripts\Activate.ps1
uvicorn main:app --reload

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Testing with Data
```powershell
# Check what data is in the database
python check_roadmap.py

# Get user info
python list_users.py

# Check file storage
python check_gridfs.py
```

---

## 9. Updating Seed Data

To add new career roles or skills:

### Edit `seed_data.py`

```python
# Add to CAREER_ROLES list
CAREER_ROLES = [
    # ... existing roles ...
    {
        "title": "Your New Role",
        "description": "Description here",
        "required_skills": ["Skill1", "Skill2"],
        "recommended_skills": ["Skill3"],
        "average_learning_hours": 200,
        "difficulty_level": "intermediate",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
]
```

Then re-run:
```powershell
python scripts/seed_data.py
```

The upsert logic will insert new roles and update existing ones by title.

---

## 10. Common Issues & Solutions

### Issue: "Database connection failed"
**Solution:**
- Check MongoDB is running
- Verify MONGODB_URL in .env
- Make sure DATABASE_NAME is set

### Issue: "Admin user already exists"
**Output:** This is normal! It means your database is already seeded.

### Issue: "Skills already exist"
**Output:** Also normal! Upsert logic prevents duplicates.

### Issue: "ModuleNotFoundError" when running seed
**Solution:**
```powershell
# Make sure you're in backend directory
cd backend
python scripts/seed_data.py
```

---

## Summary

| Command | Purpose | When to Use |
|---------|---------|------------|
| `python scripts/seed_data.py` | Initialize database | First setup, after clearing DB |
| `python make_admin.py <email>` | Grant admin rights | User management |
| `python check_roadmap.py` | View roadmap data | Debugging |
| `python check_gridfs.py` | View file storage | File issues |
| `python list_users.py` | View all users | User management |

---

## Next Steps

After seeding:
1. ✅ Database has career roles, skills, and admin user
2. ✅ Ready to create roadmaps via API
3. ✅ Ready to test frontend with real data
4. ✅ Can generate personalized learning paths
