# How to Show Templates in Frontend

## Problem
The `/templates` page shows **"No templates found"** because the database doesn't have any roadmap templates seeded.

---

## Solution: Seed Templates to Database

### Option 1: Run the Seed Script (Recommended)

```powershell
# From backend directory
cd backend
python scripts/seed_templates.py
```

This will:
- ✅ Insert roadmap templates from `data/roadmap_templates.py`
- ✅ Mark them with `is_template: True`
- ✅ Add all required fields (category, difficulty, modules, resources)
- ✅ Make them available at `/templates` page

### Option 2: Manual MongoDB Insert

If you have MongoDB Compass open, insert documents into `roadmaps` collection:

```json
{
  "title": "AWS Cloud Practitioner",
  "description": "Master Amazon Web Services fundamentals",
  "category": "cloud",
  "difficulty": "beginner",
  "estimated_weeks": 8,
  "is_template": true,
  "is_deleted": false,
  "is_public": true,
  "modules": [
    {
      "id": "module-1",
      "title": "Week 1: Cloud Fundamentals",
      "description": "Basic cloud concepts",
      "resources": [
        {
          "id": "res-1",
          "title": "What is Cloud Computing",
          "url": "https://...",
          "type": "video",
          "estimated_minutes": 15,
          "status": "locked"
        }
      ]
    }
  ],
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

---

## What Gets Seeded

From `backend/data/roadmap_templates.py`:

1. **AWS Cloud Practitioner** (8 weeks, beginner)
   - Week 1: Cloud Computing Fundamentals
   - Week 2: AWS Core Services
   - Week 3: Networking & Security
   - Week 4: Databases & Storage

2. **Data Structures & Algorithms Mastery** (12 weeks, intermediate)
   - Arrays & Strings
   - Linked Lists
   - Stacks & Queues
   - Trees & BST
   - Graphs
   - Advanced Topics

3. **MERN Stack Complete** (Full Stack Development)

4. **Next.js & Modern Frontend**

5. **Python Backend Development**

6. **Node.js & Express Mastery**

7. **TensorFlow & Deep Learning**

8. **Natural Language Processing**

9. **Kubernetes for Beginners**

Plus many more...

---

## Verify Templates Are Loaded

### Backend Check
```powershell
# Check templates in database
python check_roadmap.py
```

Look for roadmaps with `is_template: true`

### Frontend Check
1. Go to http://localhost:3000/templates
2. Should see templates with categories and "Start Learning" buttons

---

## How Templates Work

### Frontend Flow
1. **User visits** `/templates`
2. **Page fetches** `GET /api/roadmaps/templates`
3. **Backend queries** `roadmaps` collection where `is_template: true`
4. **Templates display** in grid with filters
5. **User clicks** "Start Learning"
6. **Backend clones** template to user's roadmap (creates new copy)
7. **User redirected** to `/roadmap/{newId}`

### API Endpoints

**Get Templates**
```
GET /api/roadmaps/templates
GET /api/roadmaps/templates?category=cloud
```

**Clone Template**
```
POST /api/roadmaps/templates/{template_id}/clone?user_id={userId}
```

---

## Backend Requirements

### Roadmap Template Schema

```python
{
  "_id": ObjectId,
  "title": str,                    # Template name
  "description": str,              # What user learns
  "category": str,                 # cloud, cs, web, devops, etc
  "difficulty": str,               # beginner, intermediate, advanced
  "estimated_weeks": int,          # Total duration
  "modules": [                      # Learning modules
    {
      "id": str,
      "title": str,
      "description": str,
      "order": int,
      "resources": [                # Learning resources
        {
          "id": str,
          "title": str,
          "url": str,
          "type": str,              # video, article, exercise
          "estimated_minutes": int,
          "status": str             # locked, unlocked, in_progress
        }
      ]
    }
  ],
  "is_template": True,             # REQUIRED
  "is_deleted": False,
  "is_public": True,
  "created_at": datetime,
  "updated_at": datetime
}
```

---

## Common Issues

### Q: Templates page shows "No templates found"
**A:** Run `python scripts/seed_templates.py` to insert templates

### Q: Only some categories show templates
**A:** Make sure templates have the `category` field that matches the filter

### Q: "Clone" fails with 404
**A:** Check that `is_template: true` is set on the roadmap document

### Q: Templates don't appear after seeding
**A:** Restart the backend: 
```powershell
# Kill current server (Ctrl+C)
# Then restart
python main.py
```

---

## Next Steps

1. ✅ Run seed script: `python scripts/seed_templates.py`
2. ✅ Verify in MongoDB: Check `roadmaps` collection for `is_template: true`
3. ✅ Test backend: `GET http://localhost:8000/api/roadmaps/templates`
4. ✅ Test frontend: Visit `http://localhost:3000/templates`
5. ✅ Clone a template and verify it creates a new roadmap

---

## Full Setup Checklist

- [ ] MongoDB running
- [ ] Backend activated: `.\venv\scripts\Activate.ps1`
- [ ] Run seed script: `python scripts/seed_templates.py`
- [ ] Backend running: `uvicorn main:app --reload`
- [ ] Frontend running: `npm run dev`
- [ ] Visit `/templates` page
- [ ] See template cards with categories and filters
- [ ] Click "Start Learning" button
- [ ] Verify roadmap is cloned and you're redirected
