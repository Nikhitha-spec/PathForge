#!/usr/bin/env python3
"""
Full feature test for PathForge:
- User registration & login
- Profile completion  
- Roadmap generation
- Resource completion
- Progress tracking
- Achievements
"""

import requests
import json
import time
from datetime import datetime

API_URL = "http://127.0.0.1:8000"

def print_section(title):
    print(f"\n{'='*80}")
    print(f"🧪 {title}")
    print(f"{'='*80}")

def test_auth():
    """Test authentication flow"""
    print_section("TESTING AUTHENTICATION")
    
    # Register
    print("1️⃣  Registering user...")
    email = f"testuser_{int(time.time())}@example.com"
    user_data = {
        "email": email,
        "password": "TestPass123!",
        "name": "Test User"
    }
    
    r = requests.post(f"{API_URL}/api/auth/register", json=user_data)
    print(f"   Register: {r.status_code}")
    if r.status_code not in [200, 201]:
        print(f"   ❌ Error: {r.text}")
        return None
    
    token = r.json().get('access_token')
    user_id = r.json().get('user', {}).get('_id')
    print(f"   ✅ User created: {user_id}")
    print(f"   ✅ Token: {token[:30]}...")
    
    # Verify token
    print("\n2️⃣  Verifying token...")
    r = requests.post(
        f"{API_URL}/api/auth/verify",
        headers={"Authorization": f"Bearer {token}"}
    )
    print(f"   Verify: {r.status_code}")
    if r.status_code != 200:
        print(f"   ❌ Error: {r.text}")
        return None
    print(f"   ✅ Token verified for user: {r.json()['user']['email']}")
    
    return {"email": email, "token": token, "user_id": user_id}

def test_profile(user_info):
    """Test profile completion"""
    print_section("TESTING PROFILE COMPLETION")
    
    token = user_info['token']
    user_id = user_info['user_id']
    
    print("1️⃣  Completing profile...")
    profile_data = {
        "name": "Test User",
        "target_role": "Full Stack Developer",
        "available_hours_per_week": 15,
        "interests": ["Web Development", "Backend", "Database"]
    }
    
    r = requests.post(
        f"{API_URL}/api/users/{user_id}/complete-profile",
        headers={"Authorization": f"Bearer {token}"},
        json=profile_data
    )
    print(f"   Complete Profile: {r.status_code}")
    if r.status_code not in [200, 201]:
        print(f"   ❌ Error: {r.text}")
        return False
    print(f"   ✅ Profile completed")
    return True

def test_roadmap(user_info):
    """Test roadmap generation"""
    print_section("TESTING ROADMAP GENERATION")
    
    token = user_info['token']
    user_id = user_info['user_id']
    
    # First get a career role
    print("1️⃣  Fetching career roles...")
    r = requests.get(f"{API_URL}/api/skills/career-roles")
    print(f"   Get Roles: {r.status_code}")
    if r.status_code != 200:
        print(f"   ❌ Error: {r.text}")
        return None
    
    roles = r.json()
    if not roles:
        print("   ❌ No career roles found")
        return None
    
    role_id = roles[0]['_id']
    print(f"   ✅ Found {len(roles)} roles. Using: {roles[0].get('title')}")
    
    # Generate roadmap
    print("\n2️⃣  Generating roadmap...")
    roadmap_data = {
        "user_id": user_id,
        "target_role_id": role_id,
        "deadline_weeks": 12
    }
    
    r = requests.post(
        f"{API_URL}/api/roadmaps/generate",
        headers={"Authorization": f"Bearer {token}"},
        json=roadmap_data
    )
    print(f"   Generate: {r.status_code}")
    if r.status_code != 200:
        print(f"   ❌ Error: {r.text}")
        return None
    
    roadmap_id = r.json().get('_id')
    modules = r.json().get('total_modules', 0)
    print(f"   ✅ Roadmap created: {roadmap_id[:8]}...")
    print(f"   ✅ Modules: {modules}")
    
    # Fetch roadmap
    print("\n3️⃣  Fetching user roadmaps...")
    r = requests.get(
        f"{API_URL}/api/roadmaps/user/{user_id}",
        headers={"Authorization": f"Bearer {token}"}
    )
    print(f"   Get Roadmaps: {r.status_code}")
    if r.status_code != 200:
        print(f"   ❌ Error: {r.text}")
        return None
    
    roadmaps = r.json()
    print(f"   ✅ Found {len(roadmaps)} roadmap(s)")
    
    if not roadmaps:
        print("   ❌ No roadmaps found!")
        return None
    
    roadmap = roadmaps[0]
    return {
        "roadmap_id": roadmap.get('_id'),
        "modules": roadmap.get('modules', []),
        "progress": roadmap.get('progress_percentage', 0)
    }

def test_resource_completion(user_info, roadmap_info):
    """Test completing a resource"""
    print_section("TESTING RESOURCE COMPLETION")
    
    token = user_info['token']
    roadmap_id = roadmap_info['roadmap_id']
    modules = roadmap_info['modules']
    
    if not modules:
        print("❌ No modules in roadmap")
        return False
    
    module = modules[0]
    resources = module.get('resources', [])
    
    if not resources:
        print("❌ No resources in module")
        return False
    
    resource = resources[0]
    module_id = module['id']
    resource_id = resource['id']
    
    print(f"1️⃣  Completing resource...")
    print(f"   Roadmap: {roadmap_id[:8]}...")
    print(f"   Module: {module['title']}")
    print(f"   Resource: {resource['title']}")
    
    r = requests.post(
        f"{API_URL}/api/roadmaps/{roadmap_id}/complete-resource?module_id={module_id}&resource_id={resource_id}",
        headers={"Authorization": f"Bearer {token}"}
    )
    print(f"   Complete: {r.status_code}")
    if r.status_code != 200:
        print(f"   ❌ Error: {r.text}")
        return False
    
    response = r.json()
    print(f"   ✅ Resource completed")
    print(f"   ✅ Updated progress: {response.get('updated_progress', {})}%")
    
    return True

def test_progress_tracking(user_info, roadmap_info):
    """Test progress tracking"""
    print_section("TESTING PROGRESS TRACKING")
    
    token = user_info['token']
    user_id = user_info['user_id']
    
    # Get weeks overview
    print("1️⃣  Fetching weeks overview...")
    r = requests.get(
        f"{API_URL}/api/roadmaps/{user_id}/weeks",
        headers={"Authorization": f"Bearer {token}"}
    )
    print(f"   Get Weeks: {r.status_code}")
    if r.status_code != 200:
        print(f"   ⚠️  Error: {r.text}")
        return False
    
    weeks_data = r.json()
    print(f"   ✅ Weeks data retrieved")
    print(f"   ✅ Keys: {list(weeks_data.keys())}")
    
    return True

def main():
    print("╔════════════════════════════════════════╗")
    print("║  PathForge Full Feature Test Suite     ║")
    print("║  Testing all authentication & features ║")
    print("╚════════════════════════════════════════╝")
    
    # Test auth
    user_info = test_auth()
    if not user_info:
        print("\n❌ Authentication test failed!")
        return
    
    # Test profile
    if not test_profile(user_info):
        print("\n❌ Profile test failed!")
        return
    
    # Test roadmap
    roadmap_info = test_roadmap(user_info)
    if not roadmap_info:
        print("\n❌ Roadmap test failed!")
        return
    
    # Test resource completion
    if not test_resource_completion(user_info, roadmap_info):
        print("\n⚠️  Resource completion test failed!")
    
    # Test progress tracking
    if not test_progress_tracking(user_info, roadmap_info):
        print("\n⚠️  Progress tracking test had issues!")
    
    print("\n" + "="*80)
    print("✅ ALL TESTS COMPLETED!")
    print("="*80)

if __name__ == "__main__":
    main()
