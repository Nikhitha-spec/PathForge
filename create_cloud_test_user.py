import asyncio
from pymongo import MongoClient
from datetime import datetime
from bson import ObjectId
import bcrypt
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv("backend/.env")

async def create_test_user():
    """Create test user in MongoDB Atlas"""
    
    # Get MongoDB connection string
    mongo_url = os.getenv("MONGODB_URL")
    
    if not mongo_url:
        print("❌ MONGODB_URL not found in backend/.env")
        return
    
    try:
        # Connect to MongoDB
        client = MongoClient(mongo_url)
        db = client['pathforge']  # Database name from your .env
        
        # Test connection
        client.admin.command('ping')
        print("✅ Connected to MongoDB Atlas!")
        
        # Hash password using bcrypt (same as backend)
        test_password = "test123"
        password_hash = bcrypt.hashpw(test_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # Create test user
        test_user = {
            "email": "test@pathforge.com",
            "name": "Test User",
            "password_hash": password_hash,
            "role": "student",
            "profile_completed": False,
            "has_resume": False,
            "resume_file_id": None,
            "resume_filename": None,
            "current_skills": [],
            "target_role_id": None,
            "saved_roadmaps": [],
            "available_hours_per_week": None,
            "notification_preferences": {
                "email_enabled": True,
                "deadline_reminders": True,
                "days_before_deadline": 3,
                "weekly_summary": True,
                "module_completion": True
            },
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        # Check if user exists
        existing = db.users.find_one({"email": test_user["email"]})
        
        if existing:
            print(f"✓ User already exists: {existing['email']}")
        else:
            result = db.users.insert_one(test_user)
            print("✅ Created test user!")
            print(f"  Email: test@pathforge.com")
            print(f"  Password: {test_password}")
            print(f"  Role: student")
            print(f"\n📝 Use these credentials to log in:")
            print(f"  Email: test@pathforge.com")
            print(f"  Password: {test_password}")
        
        # Show all users
        print("\n📋 All users in database:")
        users = list(db.users.find({}, {"_id": 1, "email": 1, "role": 1}))
        if users:
            for user in users:
                print(f"  - {user['email']} (role: {user.get('role', 'student')})")
        else:
            print("  (No users found)")
        
        client.close()
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        print("\nMake sure:")
        print("1. You're connected to internet")
        print("2. MongoDB connection string is correct in backend/.env")
        print("3. Your IP is whitelisted in MongoDB Atlas")

if __name__ == "__main__":
    asyncio.run(create_test_user())
