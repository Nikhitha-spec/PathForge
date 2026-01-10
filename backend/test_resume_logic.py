import asyncio
import os
from bson import ObjectId
import sys

# Add backend to path
sys.path.append(os.getcwd())

async def test_resume_logic():
    try:
        from app.core.database import get_collection, connect_to_mongo
        from app.services.ai_service import AIService
        
        # We need to connect to mongo first
        os.environ["MONGODB_URL"] = "mongodb://localhost:27017" # Default
        await connect_to_mongo()
        
        users_collection = await get_collection("users")
        user = await users_collection.find_one()
        
        if not user:
            print("No users found to test with.")
            return

        user_id = str(user["_id"])
        print(f"Testing with user: {user.get('name')} ({user_id})")
        
        ai_service = AIService()
        resume = await ai_service.generate_optimized_resume(user, [])
        print("Generated Resume Preview:")
        print(resume[:200] + "...")
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Test failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_resume_logic())
