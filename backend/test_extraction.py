import docx
import asyncio
import httpx
import os
from motor.motor_asyncio import AsyncIOMotorClient

API_URL = "http://127.0.0.1:8000/api"

async def create_test_resume():
    doc = docx.Document()
    doc.add_heading('Dhanush Padarthi', 0)
    
    doc.add_heading('Summary', level=1)
    doc.add_paragraph('Experienced Full Stack Developer with 3 years of experience in building modern web applications.')
    
    doc.add_heading('Skills', level=1)
    doc.add_paragraph('Languages: Python, JavaScript, TypeScript, Golang')
    doc.add_paragraph('Frameworks: FastAPI, Next.js, React, Express')
    doc.add_paragraph('Database: MongoDB, PostgreSQL, Redis')
    doc.add_paragraph('Tools: Docker, Kubernetes, AWS, Git')
    
    doc.add_heading('Experience', level=1)
    doc.add_paragraph('Senior Developer at TechCorp (2021 - Present)')
    doc.add_paragraph('- Led the migration to microservices using FastAPI and Docker.')
    doc.add_paragraph('- Built responsive dashboards with React and Tailwind CSS.')
    
    doc.save('test_resume.docx')
    return 'test_resume.docx'

async def get_test_user():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["pathforge"]
    user = await db.users.find_one({"email": "n@gmal.com"})
    if user:
        return str(user["_id"])
    return None

async def perform_test():
    print("Creating test resume...")
    filename = await create_test_resume()
    
    print("Finding test user...")
    user_id = await get_test_user()
    if not user_id:
        print("Test user not found. Please register n@gmal.com first.")
        return

    print(f"Sending resume to backend for user {user_id}...")
    files = {'file': (filename, open(filename, 'rb'), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}
    
    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            response = await client.post(f"{API_URL}/users/{user_id}/upload-resume", files=files)
            if response.status_code == 200:
                result = response.json()
                print("Extraction Successful!")
                print(f"Message: {result['message']}")
                print("\nExtracted Skills:")
                for skill in result.get('extracted_skills', []):
                    print(f"  - [{skill.get('category')}] {skill.get('name')} ({skill.get('proficiency')})")
                
                print(f"\nEducation: {result.get('education')}")
                print(f"Experience: {result.get('experience_years')} years")
            else:
                print(f"❌ Error {response.status_code}: {response.text}")
        except Exception as e:
            print(f"❌ Request failed: {e}")

if __name__ == "__main__":
    asyncio.run(perform_test())
