from pymongo import MongoClient
client = MongoClient('mongodb://localhost:27017/')
db = client['pathforge']
roadmap = db['roadmaps'].find_one()
if roadmap:
    print(f"ROADMAP_ID:{roadmap['_id']}")
    print(f"USER_ID:{roadmap['user_id']}")
else:
    print("NO_ROADMAP_FOUND")
client.close()
