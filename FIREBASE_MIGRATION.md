# Firebase to MongoDB Authentication Migration

## Summary
Successfully migrated PathForge from Firebase Authentication to MongoDB-based authentication with JWT tokens.

## Changes Made

### Backend Changes

#### 1. Dependencies
- **Removed**: `firebase-admin==6.4.0`
- **No new dependencies added** (bcrypt, passlib, python-jose already present in requirements.txt)

#### 2. Authentication Routes (`backend/api/routes/auth.py`)
- Replaced Firebase token verification with JWT token verification
- Implemented password hashing using bcrypt
- Created three main endpoints:
  - **POST /api/auth/register** - User registration with email/password
  - **POST /api/auth/login** - User login with email/password
  - **POST /api/auth/verify** - Verify JWT token and return user data

#### 3. User Model (`backend/models/user.py` and `backend/app/models/user.py`)
- **Removed**: `firebase_uid` field
- **Added**: `password_hash` field
- Authentication now uses MongoDB user `_id` instead of Firebase UID

#### 4. Database Layer
- Updated all Firebase references to use MongoDB user `_id`
- Email is now the primary lookup field (case-insensitive)

#### 5. Helper Scripts
- **check_admin_user.py** - Updated to remove firebase_uid references
- **list_all_users.py** - Updated to remove firebase_uid references
- **create_test_admin.py** - Updated to use password hashing instead of Firebase auth
- **setup_admin_user.py** - Uses password-based authentication

### Frontend Changes

#### 1. Dependencies
- **Removed**: `firebase` package from package.json

#### 2. Authentication Context (`frontend/src/contexts/AuthContext.tsx`)
- Replaced Firebase authentication with MongoDB-based JWT authentication
- Token is now stored in localStorage
- Removed Firebase SDK imports and calls
- Authentication methods:
  - `register(email, password, name)` - POST to `/api/auth/register`
  - `login(email, password)` - POST to `/api/auth/login`
  - `logout()` - Clears token and user data

#### 3. Login Page (`frontend/src/app/login/page.tsx`)
- Removed Google sign-in button
- Simplified to email/password login only
- Uses new MongoDB-based authentication

#### 4. Register Page (`frontend/src/app/register/page.tsx`)
- Removed Google sign-in option
- Simplified to email/password registration
- Includes password strength requirements

#### 5. Chatbot Component (`frontend/src/components/Chatbot.tsx`)
- Replaced Firebase token retrieval with JWT token from context
- Now uses `useAuth()` hook to get token

#### 6. Admin Page (`frontend/src/app/admin/page.tsx`)
- Updated user checks to use `userData` instead of Firebase user object

#### 7. Firebase Initialization File
- **Removed**: `frontend/src/lib/firebase.ts`

#### 8. API Client (`frontend/lib/api.ts`)
- Updated `apiRequest()` function to support JWT token in Authorization header
- Updated auth endpoints to work with new MongoDB auth system
- Changed verify token endpoint to use new structure

#### 9. Environment Configuration
- **Removed**: All `NEXT_PUBLIC_FIREBASE_*` variables
- **Kept**: `NEXT_PUBLIC_API_URL`
- Updated `.env.local.example` to reflect new requirements

### Documentation Changes

#### README.md
- Updated Technology Stack to reflect MongoDB-based auth with JWT
- Simplified environment variables section
- Updated authentication flow description
- Removed Firebase-specific setup instructions

#### .env.local.example
- Simplified to only include `NEXT_PUBLIC_API_URL`

#### .env.example (Backend)
- Added `JWT_SECRET_KEY` for JWT token generation
- Removed `FIREBASE_CREDENTIALS_PATH`

## Environment Variables Required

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

## Login Credentials

### Creating Test Users

**Method 1: Via Frontend**
1. Go to `http://localhost:3000/register`
2. Enter email, password, and name
3. Click "Create Account"

**Method 2: Via Script**
```bash
python create_test_admin.py
# Creates admin@pathforge.test with password: admin123
```

## Security Features

1. **Password Hashing**: All passwords are hashed using bcrypt
2. **JWT Tokens**: 24-hour expiration
3. **MongoDB**: Case-insensitive email validation (emails stored lowercase)
4. **Token Storage**: Stored in localStorage (consider using httpOnly cookies for production)

## Migration Checklist

- ✅ Removed Firebase dependencies from backend
- ✅ Removed Firebase dependencies from frontend
- ✅ Implemented MongoDB-based registration
- ✅ Implemented MongoDB-based login
- ✅ Implemented JWT token verification
- ✅ Updated user model to remove firebase_uid
- ✅ Updated all authentication routes
- ✅ Updated AuthContext for MongoDB auth
- ✅ Updated login/register pages
- ✅ Removed Firebase initialization file
- ✅ Updated API client for JWT tokens
- ✅ Updated helper scripts
- ✅ Updated documentation
- ✅ Updated environment variables

## Testing Steps

1. **Test Registration**
   - Navigate to `/register`
   - Create new account
   - Should be redirected to dashboard

2. **Test Login**
   - Navigate to `/login`
   - Enter credentials
   - Should be redirected to dashboard

3. **Test Token Persistence**
   - Log in
   - Refresh page
   - Should remain logged in

4. **Test Logout**
   - Click logout
   - Token should be cleared
   - Should redirect to login

## Notes

- Google authentication has been completely removed in favor of simpler MongoDB auth
- Firebase Storage is not being used for authentication anymore
- Consider implementing email verification for production
- Consider using httpOnly cookies instead of localStorage for token storage
- Consider implementing password reset functionality
