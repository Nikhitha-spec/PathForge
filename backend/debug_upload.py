import asyncio
import httpx
from motor.motor_asyncio import AsyncIOMotorClient
import os

MONGODB_URL = "mongodb://localhost:27017"
DATABASE_NAME = "pathforge"
API_URL = "http://127.0.0.1:8000/api"

async def get_any_user_id():
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DATABASE_NAME]
    user = await db.users.find_one()
    if user:
        return str(user["_id"])
    
    print("No user found in DB. Trying to register...")
    async with httpx.AsyncClient() as http:
        # Register
        res = await http.post(f"{API_URL}/auth/register", json={
            "email": "test_integration@example.com",
            "password": "password123",
            "name": "Test Integration User",
            "role": "student"
        })
        if res.status_code == 200:
            return res.json()["user"]["_id"]
        else:
            print(f"Registration failed: {res.text}")
            return None

async def test_upload():
    print("Starting integration test...")
    user_id = await get_any_user_id()
    if not user_id:
        print("Failed to get/create a user ID. Aborting.")
        return

    print(f"Target User ID: {user_id}")
    
    # Create dummy resume
    resume_content = """
    Jane Doe
    Python Developer
    
    Summary:
    Experienced developer with 5 years in Python, FastAPI, and React.
    
    Skills:
    - Python
    - FastAPI
    - React.js
    - MongoDB
    - Docker
    """
    
    with open("dummy_resume.txt", "w", encoding="utf-8") as f:
        f.write(resume_content)

    # Upload
    print("Uploading resume...")
    files = {'file': ('dummy_resume.txt', open('dummy_resume.txt', 'rb'), 'text/plain')}
    
    async with httpx.AsyncClient(timeout=60.0) as client:
        try:
            response = await client.post(f"{API_URL}/users/{user_id}/upload-resume", files=files)
            print(f"Status Code: {response.status_code}")
            print(f"Response: {response.json()}")
        except Exception as e:
            print(f"Request failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_upload())
