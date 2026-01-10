from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
import os

async def main():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client.pathforge
    roadmaps = await db.roadmaps.find().to_list(100)
    for r in roadmaps:
        print(f"Roadmap {r['_id']}: {len(r.get('modules', []))} modules")
        for i, m in enumerate(r.get('modules', [])):
            print(f"  Module {i}: {m.get('title')}")

if __name__ == "__main__":
    asyncio.run(main())
