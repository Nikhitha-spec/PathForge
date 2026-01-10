from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from bson import ObjectId
import io

from services.gridfs_service import GridFSService
from database.connection import get_collection

router = APIRouter()

@router.get("/{user_id}/resume")
async def download_resume(user_id: str):
    """Download user's resume file"""
    try:
        # Get user to find resume file ID
        users_collection = await get_collection("users")
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        if not user.get("has_resume") or not user.get("resume_file_id"):
            raise HTTPException(status_code=404, detail="Resume not found")
        
        file_id = user.get("resume_file_id")
        filename = user.get("resume_filename", "resume.pdf")
        
        # Download from GridFS
        file_data = await GridFSService.download_file(file_id)
        
        # Determine content type based on file extension
        content_type = "application/pdf"
        if filename.endswith('.docx'):
            content_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        elif filename.endswith('.doc'):
            content_type = "application/msword"
        
        return StreamingResponse(
            io.BytesIO(file_data),
            media_type=content_type,
            headers={
                "Content-Disposition": f"attachment; filename={filename}"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to download resume: {str(e)}")

@router.get("/{user_id}/resume/optimized")
async def download_optimized_resume(user_id: str):
    """Generate and download an AI-optimized resume based on current skills"""
    try:
        from database.connection import get_collection
        from bson import ObjectId
        
        users_collection = await get_collection("users")
        skills_collection = await get_collection("skills")
        
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
            
        # Get full skill names
        skills = []
        current_skills = user.get("current_skills", [])
        if not isinstance(current_skills, list):
            current_skills = []
            
        for user_skill in current_skills:
            if not isinstance(user_skill, dict) or "skill_id" not in user_skill:
                continue
                
            skill_id_str = user_skill["skill_id"]
            try:
                skill_doc = await skills_collection.find_one({"_id": ObjectId(skill_id_str)})
                if skill_doc:
                    skills.append(skill_doc["name"])
            except Exception as skill_err:
                print(f"⚠️ [RESUME GEN] Error fetching skill {skill_id_str}: {skill_err}")
                continue
        
        from services.ai_service import ai_service
        
        # Ensure user data passed to AI is clean
        resume_markdown = await ai_service.generate_optimized_resume(user, skills)
        
        # Convert Markdown to DOCX
        from docx import Document
        from docx.shared import Pt
        doc = Document()
        
        # Basic Markdown parser for the docx generator
        lines = resume_markdown.split('\n')
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            if line.startswith('# '):
                doc.add_heading(line[2:], level=0)
            elif line.startswith('## '):
                doc.add_heading(line[3:], level=1)
            elif line.startswith('### '):
                doc.add_heading(line[4:], level=2)
            elif line.startswith('- ') or line.startswith('* '):
                doc.add_paragraph(line[2:], style='List Bullet')
            else:
                doc.add_paragraph(line)
        
        # Save to buffer
        file_stream = io.BytesIO()
        doc.save(file_stream)
        file_stream.seek(0)
        
        # Defensive filename generation
        raw_name = user.get("name") or "User"
        safe_name = str(raw_name).replace(" ", "_").replace("/", "-")
        filename = f"Optimized_Resume_{safe_name}.docx"
        
        return StreamingResponse(
            file_stream,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"❌ [RESUME GEN] Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate optimized resume: {str(e)}")

@router.delete("/{user_id}/resume")
async def delete_resume(user_id: str):
    """Delete user's resume file"""
    try:
        users_collection = await get_collection("users")
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        if user.get("has_resume") and user.get("resume_file_id"):
            # Delete from GridFS
            await GridFSService.delete_file(user.get("resume_file_id"))
            
            # Update user record
            await users_collection.update_one(
                {"_id": ObjectId(user_id)},
                {
                    "$set": {
                        "has_resume": False,
                        "resume_file_id": None,
                        "resume_filename": None
                    }
                }
            )
        
        return {"message": "Resume deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete resume: {str(e)}")
