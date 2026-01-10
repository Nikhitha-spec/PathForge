from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Body
from typing import Optional
from bson import ObjectId
import os
import tempfile
from datetime import datetime
from pydantic import BaseModel

from models.user import User, UserProfile, UserUpdate, AddSkillRequest, UserSkill, UpdateNotificationPreferencesRequest
from database.connection import get_collection
from services.resume_parser import ResumeParser
from services.ai_service import AIService
from services.gridfs_service import GridFSService

class UpdateSkillRequest(BaseModel):
    proficiency: str

router = APIRouter()
ai_service = AIService()

@router.get("/{user_id}")
async def get_user(user_id: str):
    """Get user by ID"""
    try:
        users_collection = await get_collection("users")
        skills_collection = await get_collection("skills")
        
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user["_id"] = str(user["_id"])
        
        # Populate skill names
        enriched_skills = []
        for user_skill in user.get("current_skills", []):
            skill = await skills_collection.find_one({"_id": ObjectId(user_skill["skill_id"])})
            if skill:
                enriched_skills.append({
                    "skill_id": user_skill["skill_id"],
                    "name": skill["name"],
                    "category": skill.get("category", ""),
                    "proficiency": user_skill["proficiency"],
                    "added_at": user_skill["added_at"]
                })
        
        user["current_skills"] = enriched_skills
        return user
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{user_id}")
async def update_user(user_id: str, user_update: UserUpdate):
    """Update user profile"""
    try:
        users_collection = await get_collection("users")
        
        update_data = {k: v for k, v in user_update.dict(exclude_unset=True).items() if v is not None}
        update_data["updated_at"] = datetime.utcnow()
        
        result = await users_collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="User not found or no changes made")
        
        return {"message": "User updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{user_id}/upload-resume")
async def upload_resume(
    user_id: str,
    file: UploadFile = File(...)
):
    """Upload and process user resume"""
    users_collection = await get_collection("users")
    try:
        # Validate file type
        allowed_extensions = ['.pdf', '.docx', '.doc']
        file_ext = os.path.splitext(file.filename)[1].lower()
        
        if file_ext not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid file type. Allowed: {', '.join(allowed_extensions)}"
            )
        
        # Read file data
        file_data = await file.read()
        
        # Upload to MongoDB GridFS
        file_id = await GridFSService.upload_file(
            file_data=file_data,
            filename=file.filename,
            user_id=user_id,
            content_type=file.content_type or "application/octet-stream"
        )
        
        # Save to temporary file for parsing
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp_file:
            tmp_file.write(file_data)
            temp_path = tmp_file.name
        
        try:
            # Extract text from resume
            resume_text = ResumeParser.parse_resume(temp_path, file_ext)
            cleaned_text = ResumeParser.clean_text(resume_text)
            
            # Extract skills using AI
            extracted_data = await ai_service.extract_skills_from_resume(cleaned_text)
            
            # Get skills collection to match extracted skill names with skill IDs
            skills_collection = await get_collection("skills")
            
            # Convert extracted skill names to UserSkill objects
            user_skills = []
            extracted_skills = extracted_data.get("skills", [])
            for item in extracted_skills:
                if isinstance(item, str):
                    skill_name = item
                    category = "Uncategorized"
                else:
                    skill_name = item.get("name", "")
                    category = item.get("category", "General")
                
                if not skill_name:
                    continue

                import re
                escaped_name = re.escape(skill_name)
                skill = await skills_collection.find_one({"name": {"$regex": f"^{escaped_name}$", "$options": "i"}})
                
                if skill:
                    skill_id = str(skill["_id"])
                    # If existing skill has no category or generic category, update it with what AI found
                    current_cat = skill.get("category", "General")
                    if current_cat in ["General", "Uncategorized"] and category not in ["General", "Uncategorized"]:
                        await skills_collection.update_one(
                            {"_id": skill["_id"]},
                            {"$set": {"category": category}}
                        )
                else:
                    new_skill_doc = {
                        "name": skill_name,
                        "category": category,
                        "created_at": datetime.utcnow()
                    }
                    res = await skills_collection.insert_one(new_skill_doc)
                    skill_id = str(res.inserted_id)

                user_skills.append({
                    "skill_id": skill_id,
                    "proficiency": "Intermediate",
                    "added_at": datetime.utcnow()
                })
            
            # Retrieve existing user skills to prevent overwriting
            existing_user = await users_collection.find_one({"_id": ObjectId(user_id)})
            existing_skills = existing_user.get("current_skills", [])
            
            # Create a dictionary of existing skills by skill_id for easy lookup
            existing_skills_map = {s["skill_id"]: s for s in existing_skills}
            
            # Merge new skills
            for new_skill in user_skills:
                # If skill doesn't exist, add it
                if new_skill["skill_id"] not in existing_skills_map:
                    existing_skills.append(new_skill)
                # Optional: Update proficiency if needed, but for now we'll keep existing proficiency
            
            # Update user profile
            await users_collection.update_one(
                {"_id": ObjectId(user_id)},
                {
                    "$set": {
                        "has_resume": True,
                        "resume_file_id": file_id,
                        "resume_filename": file.filename,
                        "current_skills": existing_skills,
                        "updated_at": datetime.utcnow()
                    }
                }
            )
            
            # Prepare enriched response for those skills
            enriched_user_skills = []
            for us in user_skills:
                skill_doc = await skills_collection.find_one({"_id": ObjectId(us["skill_id"])})
                if skill_doc:
                    enriched_user_skills.append({
                        "skill_id": us["skill_id"],
                        "name": skill_doc["name"],
                        "category": skill_doc.get("category", "General"),
                        "proficiency": us["proficiency"]
                    })

            return {
                "message": "Resume uploaded and processed successfully",
                "file_id": file_id,
                "extracted_skills": enriched_user_skills,
                "experience_years": extracted_data.get("experience_years", 0),
                "education": extracted_data.get("education", "")
            }
        finally:
            # Clean up temporary file
            if os.path.exists(temp_path):
                os.remove(temp_path)
            
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"Resume processing error: {error_trace}")
        raise HTTPException(status_code=500, detail=f"Resume processing failed: {str(e)}")

@router.post("/{user_id}/complete-profile")
async def complete_profile_without_resume(user_id: str, profile: UserProfile):
    """Complete profile for users without resume"""
    try:
        users_collection = await get_collection("users")
        skills_collection = await get_collection("skills")
        
        # Find skills in database for the interests
        user_skills = []
        for interest in profile.interests:
            import re
            escaped_interest = re.escape(interest)
            skill = await skills_collection.find_one({"name": {"$regex": f"^{escaped_interest}$", "$options": "i"}})
            if skill:
                user_skills.append({
                    "skill_id": str(skill["_id"]),
                    "proficiency": "Beginner",
                    "added_at": datetime.utcnow()
                })
        
        await users_collection.update_one(
            {"_id": ObjectId(user_id)},
            {
                "$set": {
                    "name": profile.name,
                    "target_role_id": profile.target_role,
                    "available_hours_per_week": profile.available_hours_per_week,
                    "current_skills": user_skills,
                    "profile_completed": True,
                    "has_resume": False,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        return {
            "message": "Profile completed successfully",
            "added_skills": user_skills
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{user_id}/progress")
async def get_user_progress(user_id: str):
    """Get user's overall learning progress"""
    try:
        roadmaps_collection = await get_collection("roadmaps")
        roadmap = await roadmaps_collection.find_one({"user_id": user_id})
        
        if not roadmap:
            return {
                "has_roadmap": False,
                "progress_percentage": 0
            }
        
        return {
            "has_roadmap": True,
            "progress_percentage": roadmap.get("progress_percentage", 0),
            "current_module": roadmap.get("current_module_index", 0),
            "total_modules": len(roadmap.get("modules", [])),
            "target_role": roadmap.get("target_role")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Skill Management Endpoints
@router.get("/{user_id}/skills")
async def get_user_skills(user_id: str):
    """Get all skills for a user with full skill details"""
    try:
        users_collection = await get_collection("users")
        skills_collection = await get_collection("skills")
        
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Get user skills with full details
        user_skills = []
        for user_skill in user.get("current_skills", []):
            skill = await skills_collection.find_one({"_id": ObjectId(user_skill["skill_id"])})
            if skill:
                user_skills.append({
                    "skill_id": user_skill["skill_id"],
                    "name": skill["name"],
                    "category": skill["category"],
                    "proficiency": user_skill["proficiency"],
                    "added_at": user_skill["added_at"]
                })
        
        return user_skills
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{user_id}/skills")
async def add_user_skill(user_id: str, skill_request: AddSkillRequest):
    """Add a new skill to user's profile"""
    try:
        users_collection = await get_collection("users")
        skills_collection = await get_collection("skills")
        
        skill_id = skill_request.skill_id
        
        # If no skill_id but name/category provided, create a new skill or find it by name
        if not skill_id or skill_id == "custom":
            if not skill_request.name:
                raise HTTPException(status_code=400, detail="Skill name required for custom skill")
            
            import re
            escaped_name = re.escape(skill_request.name)
            skill = await skills_collection.find_one({"name": {"$regex": f"^{escaped_name}$", "$options": "i"}})
            
            if skill:
                skill_id = str(skill["_id"])
            else:
                # Create a new skill in the database
                new_skill_doc = {
                    "name": skill_request.name,
                    "category": skill_request.category or "General",
                    "created_at": datetime.utcnow()
                }
                res = await skills_collection.insert_one(new_skill_doc)
                skill_id = str(res.inserted_id)
        else:
            # Verify skill exists by ID
            skill = await skills_collection.find_one({"_id": ObjectId(skill_id)})
            if not skill:
                raise HTTPException(status_code=404, detail="Skill not found")
        
        # Check if user already has this skill
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        for existing_skill in user.get("current_skills", []):
            if existing_skill["skill_id"] == skill_id:
                raise HTTPException(status_code=400, detail="Skill already exists in your profile")
        
        # Add skill to user's profile
        new_skill = {
            "skill_id": skill_id,
            "proficiency": skill_request.proficiency,
            "added_at": datetime.utcnow()
        }
        
        await users_collection.update_one(
            {"_id": ObjectId(user_id)},
            {
                "$push": {"current_skills": new_skill},
                "$set": {"updated_at": datetime.utcnow()}
            }
        )
        
        return {
            "message": "Skill added successfully",
            "skill": {
                **new_skill,
                "name": skill["name"],
                "category": skill["category"]
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{user_id}/skills/{skill_id}")
async def update_user_skill(user_id: str, skill_id: str, request: UpdateSkillRequest):
    """Update proficiency level of a user's skill"""
    try:
        users_collection = await get_collection("users")
        
        result = await users_collection.update_one(
            {
                "_id": ObjectId(user_id),
                "current_skills.skill_id": skill_id
            },
            {
                "$set": {
                    "current_skills.$.proficiency": request.proficiency,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="User or skill not found")
        
        return {"message": "Skill updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{user_id}/skills/{skill_id}")
async def delete_user_skill(user_id: str, skill_id: str):
    """Remove a skill from user's profile"""
    try:
        users_collection = await get_collection("users")
        
        result = await users_collection.update_one(
            {"_id": ObjectId(user_id)},
            {
                "$pull": {"current_skills": {"skill_id": skill_id}},
                "$set": {"updated_at": datetime.utcnow()}
            }
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="User or skill not found")
        
        return {"message": "Skill removed successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{user_id}/notifications")
async def get_notification_preferences(user_id: str):
    """Get user notification preferences"""
    try:
        users_collection = await get_collection("users")
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Return preferences or defaults
        preferences = user.get("notification_preferences", {
            "email_enabled": True,
            "deadline_reminders": True,
            "days_before_deadline": 3,
            "weekly_summary": True,
            "module_completion": True
        })
        
        return preferences
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{user_id}/check-ats")
async def check_ats(user_id: str, target_role: str = Body(..., embed=True)):
    """Check ATS score for user's resume"""
    try:
        users_collection = await get_collection("users")
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        
        if not user or not user.get("has_resume") or not user.get("resume_file_id"):
            raise HTTPException(status_code=400, detail="No resume uploaded. Please upload a resume first.")
        
        resume_file_id = user["resume_file_id"]
        resume_filename = user.get("resume_filename", "resume.pdf")
        file_ext = os.path.splitext(resume_filename)[1].lower()
        
        # Download file from GridFS
        file_data = await GridFSService.download_file(resume_file_id)
        
        # Save to temporary file for parsing
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp_file:
            tmp_file.write(file_data)
            temp_path = tmp_file.name
            
        try:
            # Extract and clean text
            resume_text = ResumeParser.parse_resume(temp_path, file_ext)
            cleaned_text = ResumeParser.clean_text(resume_text)
            
            # Get role information for better analysis
            required_skills = []
            target_role_title = target_role
            
            try:
                roles_collection = await get_collection("career_roles")
                # Try finding by ID first, then title
                try:
                    role_doc = await roles_collection.find_one({"_id": ObjectId(target_role)})
                    if role_doc:
                        target_role_title = role_doc.get("title", target_role)
                        required_skills = role_doc.get("required_skills", [])
                except:
                    # If not an ObjectId, try finding by title
                    role_doc = await roles_collection.find_one({"title": target_role})
                    if role_doc:
                        required_skills = role_doc.get("required_skills", [])
            except Exception as e:
                print(f"Warning: Could not fetch role details for ATS check: {e}")

            # Analyze ATS score with skills context
            analysis = await ai_service.analyze_ats_score(cleaned_text, target_role_title, required_skills)
            
            # Save or update ATS history in user document
            await users_collection.update_one(
                {"_id": ObjectId(user_id)},
                {
                    "$set": {
                        "last_ats_analysis": {
                            "score": analysis["overall_score"],
                            "date": datetime.utcnow(),
                            "target_role": target_role_title,
                            "compatibility": analysis["ats_compatibility"]
                        }
                    }
                }
            )
            
            return analysis
        finally:
            if os.path.exists(temp_path):
                os.remove(temp_path)
                
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{user_id}/notifications")
async def update_notification_preferences(user_id: str, preferences: UpdateNotificationPreferencesRequest):
    """Update user notification preferences"""
    try:
        users_collection = await get_collection("users")
        
        # Build update document
        update_data = {}
        if preferences.email_enabled is not None:
            update_data["notification_preferences.email_enabled"] = preferences.email_enabled
        if preferences.deadline_reminders is not None:
            update_data["notification_preferences.deadline_reminders"] = preferences.deadline_reminders
        if preferences.days_before_deadline is not None:
            update_data["notification_preferences.days_before_deadline"] = preferences.days_before_deadline
        if preferences.weekly_summary is not None:
            update_data["notification_preferences.weekly_summary"] = preferences.weekly_summary
        if preferences.module_completion is not None:
            update_data["notification_preferences.module_completion"] = preferences.module_completion
        
        update_data["updated_at"] = datetime.utcnow()
        
        result = await users_collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="User not found")
        
        return {"message": "Notification preferences updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
