from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.server_api import ServerApi
import os
from dotenv import load_dotenv
from urllib.parse import quote_plus

load_dotenv()

class Database:
    client: AsyncIOMotorClient = None
    
db = Database()

async def get_database():
    return db.client[os.getenv("DATABASE_NAME", "pathforge")]

async def connect_to_mongo():
    """Connect to MongoDB"""
    try:
        mongodb_url = os.getenv("MONGODB_URL")
        
        # If URL contains username:password format, ensure they are URL-encoded
        if "mongodb+srv://" in mongodb_url and "@" in mongodb_url:
            # Extract and encode username and password if needed
            prefix = mongodb_url.split("://")[0] + "://"
            rest = mongodb_url.split("://", 1)[1]
            
            if "@" in rest:
                # Find the last @ which separates credentials from host
                last_at_index = rest.rfind("@")
                userinfo = rest[:last_at_index]
                conn_string = rest[last_at_index + 1:]
                
                if ":" in userinfo:
                    username, password = userinfo.split(":", 1)
                    print(f"Original username: {username}")
                    print(f"Original password: {password}")
                    # Encode username and password
                    username = quote_plus(username)
                    password = quote_plus(password)
                    mongodb_url = f"{prefix}{username}:{password}@{conn_string}"
                    print(f"Encoded connection string: {prefix}***:***@{conn_string}")
        
        db.client = AsyncIOMotorClient(
            mongodb_url,
            server_api=ServerApi('1')
        )
        # Verify connection
        await db.client.admin.command('ping')
        print("Connected to MongoDB successfully!")
    except Exception as e:
        print(f"Error connecting to MongoDB: {e}")
        raise

async def close_mongo_connection():
    """Close MongoDB connection"""
    if db.client:
        db.client.close()
        print("MongoDB connection closed")

async def get_collection(collection_name: str):
    """Get a collection from the database"""
    database = await get_database()
    return database[collection_name]
