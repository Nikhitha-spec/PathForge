from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
from bson import ObjectId

async def verify():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["pathforge"]
    user = await db.users.find_one({"email": "n@gmal.com"})
    
    print(f"User: {user['name']} ({user['email']})")
    print(f"Has Resume: {user.get('has_resume')}")
    print(f"Resume Filename: {user.get('resume_filename')}")
    
    skills = user.get('current_skills', [])
    print(f"\nSkills count: {len(skills)}")
    
    for s in skills:
        skill_doc = await db.skills.find_one({"_id": ObjectId(s['skill_id'])})
        name = skill_doc['name'] if skill_doc else "Unknown"
        cat = skill_doc.get('category', 'General') if skill_doc else "Unknown"
        print(f"  - [{cat}] {name} ({s['proficiency']})")

if __name__ == "__main__":
    asyncio.run(verify())
