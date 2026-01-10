from fastapi import APIRouter, HTTPException, Request
import os
from typing import List, Optional
from pydantic import BaseModel
from bson import ObjectId
from datetime import datetime
from database.connection import get_collection
import logging
import json
import re

router = APIRouter()

class ProjectRequest(BaseModel):
    skill_level: str
    focus_areas: List[str]
    project_count: Optional[int] = 3

class ProjectIdea(BaseModel):
    _id: Optional[str] = None
    title: str
    description: str
    difficulty: str
    technologies: List[str]
    estimated_duration: str
    learning_outcomes: List[str]
    resume_impact: str

class SaveProjectRequest(BaseModel):
    user_id: Optional[str] = None
    title: str
    description: str
    difficulty: str
    technologies: List[str]
    estimated_duration: str
    learning_outcomes: List[str]
    resume_impact: str

@router.post("/generate", response_model=List[ProjectIdea])
async def generate_projects(request: ProjectRequest):
    """Generate AI-powered project ideas"""
    try:
        logging.info(f"Generating {request.project_count} projects for {request.skill_level} in {request.focus_areas}")
        
        try:
            from groq import Groq
            api_key = os.getenv("GROQ_API_KEY")
            if not api_key:
                raise ValueError("GROQ_API_KEY not found in environment")
                
            client = Groq(api_key=api_key)
            
            prompt = f"""Generate EXACTLY {request.project_count} project ideas for a {request.skill_level} developer interested in: {', '.join(request.focus_areas)}.

For each project provide JSON with:
- title: catchy name
- description: 2-3 sentences explaining the project
- difficulty: {request.skill_level}
- technologies: array of 4-5 key technologies
- estimated_duration: e.g. '2 weeks', '1 month'
- learning_outcomes: array of 3 key things they will learn
- resume_impact: 1 sentence on why it's good for a resume

Respond with only a valid JSON array of objects."""
            
            chat_completion = client.chat.completions.create(
                model="mixtral-8x7b-32768",
                messages=[
                    {"role": "system", "content": "You are a professional career counselor and technical architect that provides helpful project ideas in JSON format."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=2048,
                response_format={"type": "json_object"} if False else None # Mixtral doesn't always support this well, let's keep it simple
            )
            
            response_text = chat_completion.choices[0].message.content
            # Clean up response text if it contains markdown code blocks
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
                
            json_match = re.search(r'\[.*\]', response_text, re.DOTALL)
            projects_data = json.loads(json_match.group() if json_match else response_text)
            
        except Exception as e:
            logging.error(f"Groq API Error or JSON Parse Error: {str(e)}")
            # Fallback: return hardcoded projects based on the request
            projects_data = []
            for i in range(min(request.project_count, 3)):
                focus = request.focus_areas[i % len(request.focus_areas)] if request.focus_areas else "Software Development"
                projects_data.append({
                    "title": f"{request.skill_level.capitalize()} {focus} Project {i+1}",
                    "description": f"A comprehensive {request.skill_level} project focused on building expertise in {focus} and related technologies.",
                    "difficulty": request.skill_level,
                    "technologies": request.focus_areas[:3] if request.focus_areas else ["JavaScript", "HTML", "CSS"],
                    "estimated_duration": "4 weeks",
                    "learning_outcomes": ["Core architecture concepts", "Industry best practices", "Modern deployment workflows"],
                    "resume_impact": "Demonstrates practical expertise and problem-solving skills in modern technology stacks."
                })
        
        projects = []
        for proj in projects_data:
            # Ensure essential fields exist
            if not isinstance(proj, dict): continue
            
            # Populate Difficulty from request if missing or different
            proj['difficulty'] = proj.get('difficulty', request.skill_level)
            
            # Map fields safely for ProjectIdea model
            projects.append(ProjectIdea(
                title=proj.get('title', 'Untitled Project'),
                description=proj.get('description', 'No description provided'),
                difficulty=proj.get('difficulty', request.skill_level),
                technologies=proj.get('technologies', []),
                estimated_duration=proj.get('estimated_duration', 'Varies'),
                learning_outcomes=proj.get('learning_outcomes', []),
                resume_impact=proj.get('resume_impact', 'High impact on portfolio')
            ))
        
        return projects
        
    except Exception as e:
        logging.error(f"Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/saved")
async def get_saved_projects(request: Request):
    """Get saved projects for the authenticated user"""
    try:
        from api.routes.auth import verify_token
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Authentication required")
        
        token = auth_header.replace("Bearer ", "")
        user_info = await verify_token(token)
        user_id = user_info["user_id"]
        
        projects_collection = await get_collection("saved_projects")
        projects = await projects_collection.find({"user_id": user_id}).to_list(length=100)
        for project in projects:
            project["_id"] = str(project["_id"])
        return projects
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/saved")
async def save_project(project: SaveProjectRequest, request: Request):
    """Save a project for the authenticated user"""
    try:
        from api.routes.auth import verify_token
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Authentication required")
        
        token = auth_header.replace("Bearer ", "")
        user_info = await verify_token(token)
        user_id = user_info["user_id"]
        
        projects_collection = await get_collection("saved_projects")
        project_data = project.dict()
        project_data["user_id"] = user_id
        project_data["saved_at"] = datetime.utcnow()
        result = await projects_collection.insert_one(project_data)
        return {"message": "Project saved", "_id": str(result.inserted_id), "success": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/saved/{project_id}")
async def delete_project(project_id: str):
    """Delete a project"""
    try:
        projects_collection = await get_collection("saved_projects")
        try:
            project_oid = ObjectId(project_id)
        except:
            raise HTTPException(status_code=400, detail="Invalid project ID")
        
        result = await projects_collection.delete_one({"_id": project_oid})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Project not found")
        return {"message": "Project deleted", "success": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/saved/{project_id}")
async def update_project(project_id: str, project: SaveProjectRequest):
    """Update a project"""
    try:
        projects_collection = await get_collection("saved_projects")
        try:
            project_oid = ObjectId(project_id)
        except:
            raise HTTPException(status_code=400, detail="Invalid project ID")
        
        project_data = project.dict()
        project_data["updated_at"] = datetime.utcnow()
        result = await projects_collection.update_one({"_id": project_oid}, {"$set": project_data})
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Project not found")
        return {"message": "Project updated", "success": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
@router.post("/generate-plan")
async def generate_project_plan(project: ProjectIdea):
    """Generate a detailed implementation plan for a project idea"""
    try:
        from services.ai_service import ai_service
        plan = await ai_service.generate_project_plan(
            project.title, 
            project.description, 
            project.technologies, 
            project.difficulty
        )
        return plan
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
