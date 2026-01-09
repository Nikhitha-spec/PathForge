# MongoDB Authentication Setup Guide

## Quick Start

### 1. Install Dependencies (Already installed)
All required packages are in `requirements.txt`:
- `passlib[bcrypt]` - Password hashing
- `python-jose[cryptography]` - JWT tokens
- `pymongo` / `motor` - MongoDB driver

### 2. Backend Setup

```bash
# Install packages
cd backend
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Required environment variables:
JWT_SECRET_KEY=your_secret_key_change_this_in_production
MONGODB_URL=mongodb://localhost:27017/
DATABASE_NAME=pathforge
```

### 3. Frontend Setup

```bash
# Install packages
cd frontend
npm install

# Create .env.local file
cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:8000
EOF
```

### 4. Run the Application

```bash
# Terminal 1: Start MongoDB
mongod  # or use MongoDB Atlas connection string

# Terminal 2: Start Backend
cd backend
python main.py
# or
uvicorn main:app --reload

# Terminal 3: Start Frontend
cd frontend
npm run dev
```

### 5. Create Test Account

**Option A: Via Frontend**
1. Go to `http://localhost:3000/register`
2. Fill in: Email, Password (min 6 chars), Name
3. Click "Create Account"

**Option B: Via Python Script**
```bash
python create_test_admin.py
# Creates: admin@pathforge.test / admin123
```

### 6. Test Login

1. Go to `http://localhost:3000/login`
2. Enter credentials
3. Click "Login"

## API Endpoints

### Authentication

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name"
}

Response:
{
  "message": "User registered successfully",
  "user": { ... user data ... },
  "access_token": "eyJ0eXA...",
  "token_type": "bearer"
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "message": "Login successful",
  "user": { ... user data ... },
  "access_token": "eyJ0eXA...",
  "token_type": "bearer"
}
```

#### Verify Token
```
POST /api/auth/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "user_id": "mongodb_user_id"
}

Response:
{
  "valid": true,
  "user": { ... user data ... }
}
```

## Database Schema

### Users Collection

```javascript
{
  "_id": ObjectId,
  "email": "user@example.com",           // Unique, lowercase
  "name": "User Name",
  "password_hash": "$2b$12$...",        // Bcrypt hash
  "role": "student",                    // "student" or "admin"
  "profile_completed": false,
  "has_resume": false,
  "resume_file_id": null,
  "resume_filename": null,
  "current_skills": [],
  "target_role_id": null,
  "saved_roadmaps": [],
  "available_hours_per_week": null,
  "notification_preferences": {
    "email_enabled": true,
    "deadline_reminders": true,
    "days_before_deadline": 3,
    "weekly_summary": true,
    "module_completion": true
  },
  "created_at": ISODate(),
  "updated_at": ISODate()
}
```

## Common Issues

### "JWT_SECRET_KEY not found"
- Add `JWT_SECRET_KEY` to your `.env` file in backend

### "Email already registered"
- User already exists in database
- Try a different email or delete from database first

### "Invalid email or password"
- Check credentials are correct
- Email must match exactly (case-insensitive match)

### "Token expired"
- Tokens expire after 24 hours
- User needs to login again

### CORS errors
- Ensure `CORS_ORIGINS` in backend `.env` includes your frontend URL
- Default: `http://localhost:3000`

## Production Checklist

- [ ] Change `JWT_SECRET_KEY` to a strong random value
- [ ] Use MongoDB Atlas instead of local MongoDB
- [ ] Update `CORS_ORIGINS` to your production domain
- [ ] Implement email verification
- [ ] Implement password reset functionality
- [ ] Consider using httpOnly cookies instead of localStorage
- [ ] Add rate limiting to auth endpoints
- [ ] Set secure password requirements
- [ ] Implement account lockout after failed attempts

## Troubleshooting

### Backend won't start
```bash
# Check if port 8000 is in use
lsof -i :8000
# or on Windows
netstat -ano | findstr :8000
```

### Frontend can't connect to backend
```bash
# Check API URL in .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000

# Test backend directly
curl http://localhost:8000/docs
```

### MongoDB connection fails
```bash
# Check MongoDB is running
mongo --version

# Test connection
python -c "from pymongo import MongoClient; MongoClient('mongodb://localhost:27017/').list_database_names()"
```

## File Locations

- **Backend Auth Routes**: `backend/api/routes/auth.py`
- **Frontend Auth Context**: `frontend/src/contexts/AuthContext.tsx`
- **Login Page**: `frontend/src/app/login/page.tsx`
- **Register Page**: `frontend/src/app/register/page.tsx`
- **User Model**: `backend/models/user.py`
