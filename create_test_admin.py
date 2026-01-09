from pymongo import MongoClient
from datetime import datetime
from bson import ObjectId
from passlib.context import CryptContext

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

client = MongoClient('mongodb://localhost:27017/')
db = client['pathforge1']

# Create test admin user with known credentials
test_password = "admin123"  # You can change this password
test_admin = {
    "_id": ObjectId(),
    "email": "admin@pathforge.test",
    "name": "Test Admin",
    "password_hash": pwd_context.hash(test_password),
    "role": "admin",
    "profile_completed": False,
    "has_resume": False,
    "resume_file_id": None,
    "resume_filename": None,
    "current_skills": [],
    "target_role_id": None,
    "saved_roadmaps": [],
    "available_hours_per_week": None,
    "notification_preferences": {},
    "created_at": datetime.utcnow(),
    "updated_at": datetime.utcnow()
}

# Check if already exists
existing = db.users.find_one({"email": "admin@pathforge.test"})
if existing:
    print("✓ Admin test account already exists!")
    print(f"  Email: {existing['email']}")
    print(f"  Role: {existing['role']}")
else:
    # Insert new test admin
    result = db.users.insert_one(test_admin)
    print("✓ Created test admin account!")
    print(f"  Email: admin@pathforge.test")
    print(f"  Password: {test_password}")
    print(f"  Role: admin")
    print(f"  ID: {result.inserted_id}")

print("\n" + "="*60)
print("INSTRUCTIONS:")
print("="*60)
print("\n1. Go to http://localhost:3000/login")
print("2. Log in with credentials:")
print("   Email: admin@pathforge.test")
print(f"   Password: {test_password}")
print("\n3. Go to http://localhost:3000/admin")
print("\n" + "="*60)
