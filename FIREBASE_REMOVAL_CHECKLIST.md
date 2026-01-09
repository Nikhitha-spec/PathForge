# Firebase Removal - Verification Checklist

## Verification Commands

Run these commands to verify all Firebase has been removed:

### Backend Verification

```bash
# Check for Firebase imports
grep -r "firebase" backend/ --include="*.py" 2>/dev/null | grep -v __pycache__ | grep -v ".pyc"
# Should return: (empty - no results)

# Check requirements.txt
grep firebase backend/requirements.txt
# Should return: (empty - no results)

# Check for firebase_uid field usage
grep -r "firebase_uid" backend/ --include="*.py" 2>/dev/null | grep -v __pycache__
# Should return: (empty - no results)
```

### Frontend Verification

```bash
# Check for Firebase imports
grep -r "firebase" frontend/ --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v node_modules | grep -v ".next"
# Should return: (empty - no results)

# Check package.json
grep firebase frontend/package.json
# Should return: (empty - no results)

# Check for Firebase usage
grep -r "getIdToken\|auth\\.currentUser\|Firebase" frontend/src/ --include="*.ts" --include="*.tsx" 2>/dev/null
# Should return: (empty - no results)

# Check firebase.ts file exists
ls -la frontend/src/lib/firebase.ts
# Should return: No such file or directory
```

## Code Review Checklist

- [ ] Backend `requirements.txt` - Firebase removed ✅
- [ ] Backend `api/routes/auth.py` - Uses JWT instead of Firebase ✅
- [ ] Backend `app/api/routes/auth.py` - Uses JWT instead of Firebase ✅
- [ ] Backend `models/user.py` - No firebase_uid field ✅
- [ ] Backend `app/models/user.py` - No firebase_uid field ✅
- [ ] Backend `scripts/seed_data.py` - No firebase_uid reference ✅
- [ ] Frontend `package.json` - Firebase package removed ✅
- [ ] Frontend `contexts/AuthContext.tsx` - Uses JWT from localStorage ✅
- [ ] Frontend `app/login/page.tsx` - No Google sign-in ✅
- [ ] Frontend `app/register/page.tsx` - Uses email/password ✅
- [ ] Frontend `components/Chatbot.tsx` - Uses JWT token ✅
- [ ] Frontend `app/admin/page.tsx` - Updated auth checks ✅
- [ ] Frontend `lib/api.ts` - Supports JWT in headers ✅
- [ ] Frontend `lib/firebase.ts` - File deleted ✅

## Database Migration (Optional)

If you have existing users in MongoDB with `firebase_uid`, remove that field:

```javascript
// MongoDB command to remove firebase_uid field from all users
db.users.updateMany({}, { $unset: { firebase_uid: "" } })
```

## Environment Variables Verification

### Frontend
```bash
# Check .env.local exists
ls -la frontend/.env.local

# Verify contains only:
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend
```bash
# Check .env exists
ls -la backend/.env

# Verify contains:
JWT_SECRET_KEY=<value>
MONGODB_URL=<value>
DATABASE_NAME=pathforge
# (And other non-Firebase variables)
```

## Functional Testing

### 1. Registration Flow
- [ ] Navigate to `/register`
- [ ] Enter valid email, password (min 6 chars), name
- [ ] Click "Create Account"
- [ ] Should see dashboard (auto-login)
- [ ] Check localStorage has `auth_token`

### 2. Login Flow
- [ ] Navigate to `/login`
- [ ] Enter registered email and password
- [ ] Click "Login"
- [ ] Should see dashboard
- [ ] Check localStorage has `auth_token`

### 3. Token Persistence
- [ ] Login successfully
- [ ] Refresh page (F5)
- [ ] Should remain logged in (auth_token still in localStorage)

### 4. Token Expiration
- [ ] Clear localStorage: `localStorage.clear()`
- [ ] Try to navigate to protected page
- [ ] Should redirect to login

### 5. Logout Flow
- [ ] Login successfully
- [ ] Click logout button
- [ ] Should redirect to login
- [ ] localStorage should be cleared

### 6. Invalid Credentials
- [ ] Try login with wrong password
- [ ] Should show error message
- [ ] Should not redirect

## Security Verification

- [ ] JWT_SECRET_KEY is set to a strong value (not default)
- [ ] Passwords are hashed (check in MongoDB with `db.users.findOne({email: "..."})`):
  - [ ] Password field should be named `password_hash`
  - [ ] Should start with `$2b$` (bcrypt hash)
- [ ] Token expires after 24 hours
- [ ] Emails are stored lowercase

## Performance Check

```bash
# Backend - Check auth endpoints respond quickly
curl -X POST http://localhost:8000/api/auth/verify \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{}'
```

## Logs to Check

### Backend Logs
- Should not see any Firebase-related warnings
- JWT token creation/verification logs

### Browser Console
- No Firebase SDK loading errors
- No missing dependency warnings

## Final Deployment Checklist

Before deploying to production:

- [ ] All Firebase code removed
- [ ] JWT_SECRET_KEY set to production value
- [ ] MongoDB connection uses production URL
- [ ] CORS_ORIGINS set to production domain
- [ ] Frontend API URL points to production backend
- [ ] SSL/HTTPS enabled
- [ ] Rate limiting enabled on auth endpoints
- [ ] Email verification implemented (recommended)
- [ ] Password reset flow implemented (recommended)
- [ ] User data encrypted in transit (HTTPS)
- [ ] Backup strategy for MongoDB in place
- [ ] Monitoring/logging configured

---

**Migration Status**: ✅ Complete
**Date**: January 8, 2026
**Firebase Removed**: All Firebase dependencies and code removed
**Authentication Type**: MongoDB with JWT tokens
