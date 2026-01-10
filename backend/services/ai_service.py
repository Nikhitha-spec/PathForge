from groq import Groq
import os
import json
from typing import List, Dict
from dotenv import load_dotenv
from services.youtube_validator import YouTubeValidator
from services.search_service import search_service
import asyncio

load_dotenv()

class AIService:
    """Service to interact with Groq API for skill extraction and roadmap generation"""
    
    def __init__(self):
        try:
            api_key = os.getenv("GROQ_API_KEY")
            if not api_key:
                print("WARNING: GROQ_API_KEY not found in environment variables. AI features will be disabled.")
                self.client = None
            else:
                self.client = Groq(api_key=api_key)
        except Exception as e:
            print(f"WARNING: Failed to initialize Groq client: {e}")
            self.client = None
        self.model = "llama-3.1-70b-versatile"
    
    async def extract_skills_from_resume(self, resume_text: str) -> Dict:
        """Extract skills and experience from resume text using AI"""
        prompt = f"""
        Analyze the following resume and extract structured information.
        
        Resume Text:
        {resume_text}
        
        Extract and return ONLY a JSON object with the following structure:
        {{
            "skills": [
                {{"name": "Skill Name", "category": "Frontend/Backend/DevOps/etc"}},
                ...
            ],
            "experience_years": <number>,
            "education": "highest degree",
            "job_titles": ["title1", "title2", ...]
        }}
        
        Focus on technical skills, frameworks, programming languages, and tools.
        Use standardized categories like: Frontend, Backend, DevOps, Data Science, Mobile, Design, Cloud, Security, Soft Skills.
        Ensure every skill has a relevant technical category.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            return result
        except Exception:
            return {
                "skills": [],
                "experience_years": 0,
                "education": "",
                "job_titles": []
            }
    
    async def analyze_skill_gap(self, current_skills: List[str], target_role: str, required_skills: List[str]) -> Dict:
        """Analyze skill gaps for a target role"""
        prompt = f"""
        Analyze the skill gap for a student targeting the role: {target_role}
        
        Current Skills: {', '.join(current_skills) if current_skills else 'None'}
        Required Skills for {target_role}: {', '.join(required_skills)}
        
        For each missing skill, determine the current level, required level, gap severity, and learning priority.
        
        Return ONLY a JSON object with this EXACT structure:
        {{
            "skill_gaps": [
                {{
                    "skill": "skill name",
                    "current_level": "None" or "Beginner" or "Intermediate" or "Advanced",
                    "required_level": "Beginner" or "Intermediate" or "Advanced" or "Expert",
                    "gap_severity": "High" or "Medium" or "Low",
                    "learning_priority": "High" or "Medium" or "Low"
                }}
            ],
            "matching_skills": ["skill1", "skill2"],
            "match_percentage": <number 0-100>,
            "priority_skills": ["most important skill to learn first"],
            "recommendations": ["recommendation 1", "recommendation 2"]
        }}
        
        gap_severity should be:
        - High: Critical skill for the role, student has no knowledge
        - Medium: Important skill, student has basic knowledge or skill is moderately important
        - Low: Nice to have skill, or student already has some experience
        
        learning_priority should be based on:
        - High: Must learn first, foundational for other skills
        - Medium: Important but can be learned after high priority skills
        - Low: Can be learned later, or nice to have
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            return result
        except Exception:
            # Return structured fallback data
            missing_skills = list(set(required_skills) - set(current_skills))
            fallback = {
                "skill_gaps": [
                    {
                        "skill": skill,
                        "current_level": "None",
                        "required_level": "Intermediate",
                        "gap_severity": "Medium",
                        "learning_priority": "Medium"
                    }
                    for skill in missing_skills
                ],
                "matching_skills": list(set(required_skills) & set(current_skills)),
                "match_percentage": 0,
                "priority_skills": missing_skills[:3] if len(missing_skills) >= 3 else missing_skills,
                "recommendations": [
                    "Focus on foundational skills first",
                    "Practice with hands-on projects",
                    "Join online communities for support"
                ]
            }
            return fallback
    
    async def generate_learning_roadmap(
        self, 
        skill_gaps: List, 
        target_role: str, 
        available_hours_per_week: int,
        deadline_weeks: int,
        difficulty_level: str = "intermediate"
    ) -> Dict:
        """Generate a personalized learning roadmap"""
        # Ensure we have valid values for calculation
        if available_hours_per_week is None:
            available_hours_per_week = 10
        if deadline_weeks is None:
            deadline_weeks = 12
            
        total_hours = available_hours_per_week * deadline_weeks
        
        # Extract skill names from skill gap objects
        if skill_gaps and isinstance(skill_gaps[0], dict):
            skill_names = [gap['skill'] for gap in skill_gaps]
        else:
            skill_names = skill_gaps
        
        # Calculate appropriate number of modules based on duration
        # Aim for roughly 2-4 weeks per module depending on duration
        if deadline_weeks <= 4:
            num_modules = 3
            module_duration = "1-2 weeks"
        elif deadline_weeks <= 8:
            num_modules = 5
            module_duration = "1-2 weeks"
        elif deadline_weeks <= 12:
            num_modules = 8
            module_duration = "1-2 weeks"
        else:
            num_modules = 12
            module_duration = "2 weeks"
        
        # Adjust guidance based on difficulty level
        difficulty_guidance = {
            "beginner": "Focus on fundamentals and step-by-step tutorials. Include more introductory content, basic concepts, and foundational knowledge. Use beginner-friendly resources with detailed explanations. Start with absolute basics.",
            "intermediate": "Balance between theory and practice. Include intermediate tutorials and hands-on projects. Assume basic programming knowledge. Cover standard industry practices and common patterns.",
            "advanced": "Focus on advanced concepts, best practices, and complex projects. Include deep-dive content, architecture patterns, production-ready implementations, and cutting-edge techniques. Assume strong foundation."
        }
        
        guidance = difficulty_guidance.get(difficulty_level, difficulty_guidance["intermediate"])
        
        # Phase 1: AI generates the curriculum structure and search queries
        prompt = f"""
        Act as an AI Career Roadmap Architect and Master Educator.
        Create a fully personalized learning roadmap for: {target_role}
        
        CONTEXT:
        - Skills to learn: {', '.join(skill_names)}
        - Total Duration: {deadline_weeks} WEEKS
        - Study Time: {available_hours_per_week} hours/week
        - Difficulty Level: {difficulty_level.upper()}
        
        DIFFICULTY LEVEL REQUIREMENTS:
        {guidance}
        
        Generate {num_modules} modules. For each module, provide:
        1. Title, Description, Skills
        2. Detailed 'concepts' for in-platform reading (at least 3-4 deep educational chunks)
        3. A specific 'search_query' to find high-quality external resources (Tutorials, Docs)
        4. Actionable 'learning_outcomes', 'practice_tasks', and a 'mini_project'
        5. 'estimated_hours' for the entire module
        
        Return ONLY a JSON object:
        {{
            "modules": [
                {{
                    "title": "Module name",
                    "description": "2-3 sentences",
                    "skills_covered": ["skill1", "skill2"],
                    "search_query": "specific search string for this topic",
                    "estimated_hours": <number>,
                    "order": <number>,
                    "learning_outcomes": ["outcome1", "outcome2"],
                    "concepts": [
                        {{
                            "title": "Concept Name",
                            "explanation": "Detailed explanation (2-3 paragraphs)",
                            "code_snippet": "Optional code example"
                        }}
                    ],
                    "practice_tasks": ["task 1", "task 2"],
                    "mini_project": "Project description",
                    "resources": [] # Leave empty, will be filled dynamically
                }}
            ]
        }}
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            modules = result.get("modules", [])
            
            # Phase 2: Dynamic Resource Discovery (Parallel)
            async def enrich_module(module):
                query = module.get("search_query")
                if not query:
                    return module
                
                # Fetch fresh resources from the web dynamically
                tasks = [
                    search_service.search_youtube(query, max_results=3),
                    search_service.search_practice(query, max_results=2)
                ]
                youtube_results, practice_results = await asyncio.gather(*tasks)
                
                # Convert results to roadmap resources
                resources = []
                import uuid
                # Add YouTube
                for idx, r in enumerate(youtube_results):
                    resources.append({
                        "id": str(uuid.uuid4()),
                        "title": r["title"],
                        "url": r["url"],
                        "description": r["description"][:120] + "...",
                        "estimated_hours": 1.0,
                        "resource_type": "video",
                        "order": idx
                    })
                # Add Practice/Docs
                for idx, r in enumerate(practice_results):
                    resources.append({
                        "id": str(uuid.uuid4()),
                        "title": r["title"],
                        "url": r["url"],
                        "description": r["description"][:120] + "...",
                        "estimated_hours": 2.0,
                        "resource_type": "practice" if any(p in r["url"].lower() for p in ["freecodecamp", "scrimba", "github"]) else "article",
                        "order": len(youtube_results) + idx
                    })
                
                module["resources"] = resources
                return module

            # Run parallel enrichment
            result["modules"] = await asyncio.gather(*[enrich_module(m) for m in modules])
            
            # Phase 3: Post-processing and Validation
            validator = YouTubeValidator()
            for module in result.get("modules", []):
                for res in module.get("resources", []):
                    if "youtube.com" in res["url"] or "youtu.be" in res["url"]:
                        res["url"] = await validator.validate_and_fix_url(res["url"])
            
            return result
        except Exception as e:
            # Return a basic fallback structure
            return {
                "modules": [
                    {
                        "title": f"Learn {skill_names[0] if skill_names else 'Fundamentals'}",
                        "description": "Get started with the basics",
                        "skills_covered": skill_names[:2] if len(skill_names) >= 2 else skill_names,
                        "estimated_hours": 20,
                        "order": 0,
                        "resources": [
                            {
                                "title": "Getting Started Guide",
                                "url": "https://www.example.com",
                                "description": "Beginner-friendly introduction",
                                "estimated_hours": 10,
                                "resource_type": "course",
                                "order": 0
                            }
                        ]
                    }
                ]
            }
    
    async def generate_module_summary(self, module_data: Dict, user_progress: Dict) -> str:
        """Generate a summary when a module is completed"""
        prompt = f"""
        Generate a motivational summary for a student who just completed a learning module.
        
        Module: {module_data.get('title')}
        Skills Covered: {', '.join(module_data.get('skills_covered', []))}
        Time Spent: {user_progress.get('time_spent_hours', 0)} hours
        Resources Completed: {user_progress.get('resources_completed', 0)}
        Resources Skipped: {user_progress.get('resources_skipped', 0)}
        
        Create a brief, encouraging summary (3-4 sentences) highlighting:
        - What they've accomplished
        - Skills they've gained
        - What's next
        
        Return only the summary text.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.8
            )
            
            return response.choices[0].message.content.strip()
        except Exception:
            return "Great job completing this module! Keep up the excellent work on your learning journey."
    
    async def generate_project_ideas(
        self,
        skill_level: str,
        focus_areas: List[str],
        user_skills: List[str],
        roadmaps: List[Dict],
        count: int = 3
    ) -> List[Dict]:
        """Generate resume-ready project ideas based on user's skills and goals"""
        
        # Build context from user's data
        skills_context = ", ".join(user_skills) if user_skills else "beginner level"
        focus_context = ", ".join(focus_areas) if focus_areas else "general software development"
        roadmap_context = ""
        
        if roadmaps:
            roadmap_titles = [r.get("title", "") for r in roadmaps[:3]]
            roadmap_context = f"\nActive learning paths: {', '.join(roadmap_titles)}"
        
        prompt = f"""
        Generate {count} unique, resume-ready project ideas for a {skill_level} developer.
        
        User Context:
        - Current Skills: {skills_context}
        - Focus Areas: {focus_context}{roadmap_context}
        
        For each project, provide:
        1. A catchy, professional title
        2. A detailed description (2-3 sentences)
        3. Difficulty level (Beginner/Intermediate/Advanced)
        4. List of technologies to use (5-8 technologies)
        5. Estimated duration (e.g., "2-3 weeks", "1 month")
        6. Key learning outcomes (4-5 points)
        7. Resume impact statement (how it helps career)
        
        Make projects practical, impressive for employers, and aligned with current industry trends.
        Ensure projects demonstrate real-world problem-solving.
        
        Return ONLY a JSON array with this exact structure:
        [
            {{
                "title": "Project Title",
                "description": "Detailed description...",
                "difficulty": "Intermediate",
                "technologies": ["Tech1", "Tech2", ...],
                "estimated_duration": "2-3 weeks",
                "learning_outcomes": ["Outcome1", "Outcome2", ...],
                "resume_impact": "How this project strengthens your resume..."
            }}
        ]
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            
            # Handle if result is wrapped in a key or is direct array
            if isinstance(result, dict):
                # Try common keys
                projects = result.get("projects") or result.get("project_ideas") or result.get("data") or []
            else:
                projects = result
            
            return projects if isinstance(projects, list) else []
            
        except Exception:
            # Return fallback projects
            return [
                {
                    "title": f"{focus_areas[0] if focus_areas else 'Full Stack'} Portfolio Project",
                    "description": "Build a comprehensive project showcasing your skills in modern development.",
                    "difficulty": skill_level.capitalize(),
                    "technologies": user_skills[:5] if user_skills else ["React", "Node.js", "MongoDB"],
                    "estimated_duration": "3-4 weeks",
                    "learning_outcomes": [
                        "End-to-end development experience",
                        "Deployment and DevOps practices",
                        "Code quality and testing",
                        "Project documentation"
                    ],
                    "resume_impact": "Demonstrates full project lifecycle management and technical versatility"
                }
            ]

    async def validate_and_fix_roadmap_resources(self, roadmap_data: Dict) -> Dict:
        """
        Validate YouTube URLs in roadmap resources and replace unavailable ones with alternatives
        """
        youtube_validator = YouTubeValidator()
        fixed_modules = []
        
        for module_data in roadmap_data.get("modules", []):
            fixed_resources = []
            
            for resource in module_data.get("resources", []):
                # Check if it's a YouTube URL
                if "youtube.com" in resource["url"] or "youtu.be" in resource["url"]:
                    try:
                        # Validate the YouTube video
                        is_available, video_id = await youtube_validator.is_video_available(resource["url"])
                        
                        if not is_available:
                            # Ask AI to suggest an alternative resource
                            alternative = await self._get_alternative_resource(
                                resource["title"],
                                resource.get("description", ""),
                                module_data.get("description", "")
                            )
                            
                            if alternative:
                                fixed_resources.append(alternative)
                            else:
                                # Keep the original but flag it
                                fixed_resources.append(resource)
                        else:
                            # Video is available, standardize URL
                            fixed_url = f"https://www.youtube.com/watch?v={video_id}"
                            resource["url"] = fixed_url
                            fixed_resources.append(resource)
                    
                    except Exception:
                        # Keep original resource if validation fails
                        fixed_resources.append(resource)
                else:
                    # Non-YouTube resources don't need validation
                    fixed_resources.append(resource)
            
            # Update module with fixed resources
            module_data["resources"] = fixed_resources
            fixed_modules.append(module_data)
        
        roadmap_data["modules"] = fixed_modules
        return roadmap_data

    async def _get_alternative_resource(self, title: str, description: str, module_description: str) -> Dict:
        """
        Use AI to suggest an alternative resource when YouTube video is unavailable
        """
        prompt = f"""
        A YouTube video resource is unavailable. Suggest ONE alternative resource.
        
        Resource: {title}
        Resource Description: {description}
        Module Context: {module_description}
        
        Return ONLY a JSON object with this structure:
        {{
            "title": "Alternative resource title",
            "url": "https://www.example.com/resource",
            "description": "Brief description of the alternative",
            "estimated_hours": <number>,
            "resource_type": "article|course|practice|documentation"
        }}
        
        Prefer resources from:
        1. freeCodeCamp.org (has many great tutorials)
        2. Coursera (free courses with great content)
        3. Udemy (popular paid courses)
        4. Official documentation
        5. Other reputable learning platforms
        
        Return valid, real URLs only - no placeholders.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            return result if result.get("url") else None
        except Exception:
            return None

    async def analyze_ats_score(self, resume_text: str, target_role: str, required_skills: List[str] = None) -> Dict:
        """Analyze resume against ATS standards for a specific role with deep skill matching"""
        skills_context = f"\nRequired skills for this role: {', '.join(required_skills)}" if required_skills else ""
        
        prompt = f"""
        Act as a high-end Applicant Tracking System (ATS) used by Fortune 500 companies. 
        Your task is to provide a rigorous, objective, and professional analysis of the following resume for the role of: {target_role}.
        {skills_context}

        Resume Text to Analyze:
        ---
        {resume_text}
        ---

        Evaluation Criteria:
        1. Keyword & Skill Alignment: How well does the resume text match the required skills and common industry terms for {target_role}?
        2. ATS-Friendly Formatting: Is the text structured in a way that typical parsers (like Workday, Taleo, or Lever) can accurately extract? (e.g., standard section headings, no complex tables/graphics represented in text, clear dates).
        3. Quantifiable Impact: Does the experience section use numbers, percentages, and metrics to demonstrate achievement?
        4. Contact & Personal Branding: Presence of email, phone, LinkedIn, and professional portfolio/GitHub.
        5. Action Verbs & Impact: Use of strong action verbs and measurable outcomes.
        6. Industry-Specific Terminology: Proper use of industry jargon and technical terms.

        Provide a very specific and helpful critique with actionable recommendations.
        
        Return ONLY a JSON object with this EXACT structure:
        {{
            "overall_score": <rigorous number 0-100 based on standard industry benchmarks>,
            "ats_compatibility": "High" | "Medium" | "Low",
            "pass_probability": <percentage 0-100 of passing initial ATS screening>,
            "feedback": {{
                "keywords": {{
                    "score": <0-100>,
                    "found": ["specific keywords found from the resume"],
                    "missing": ["critical industry keywords or skills that should be added"],
                    "match_analysis": "Brief analysis of keyword density and relevance",
                    "keyword_density": <percentage of role-relevant keywords>
                }},
                "formatting": {{
                    "score": <0-100>,
                    "suggestions": ["Specific structural tips"],
                    "issues": ["List formatting problems"]
                }},
                "content_quality": {{
                    "score": <0-100>,
                    "tips": ["Actionable advice on bullets, metrics, and summary section"],
                    "quantifiable_achievements": <number of quantified achievements found>,
                    "action_verbs_count": <count of strong action verbs>,
                    "xyz_formula_check": "Analyze if bullets follow 'Accomplished [X] as measured by [Y], by doing [Z]'"
                }},
                "contact_info": {{
                    "score": <0-100>,
                    "has_email": <true/false>,
                    "has_phone": <true/false>,
                    "has_linkedin": <true/false>,
                    "has_github": <true/false>,
                    "recommendations": ["What to add"]
                }},
                "personal_branding": {{
                    "score": <0-100>,
                    "has_summary": <true/false>,
                    "summary_quality": "Excellent" | "Good" | "Fair" | "Poor" | "Missing",
                    "tips": ["Improvement advice"]
                }},
                "section_scores": {{
                    "header": <0-100>,
                    "summary": <0-100>,
                    "experience": <0-100>,
                    "education": <0-100>,
                    "skills": <0-100>
                }}
            }},
            "priority_fixes": ["Fix 1", "Fix 2", "Fix 3"],
            "strengths": ["Strength 1", "Strength 2"],
            "competitive_analysis": "How this compares to industry standards",
            "estimated_ranking": "Top 5%" | "Top 10%" | "Top 25%" | "Top 50%" | "Below Average"
        }}
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a specialized ATS Parser and Career Consultant API. You provide objective, metric-driven feedback."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2,
                response_format={"type": "json_object"}
            )
            
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            print(f"ATS Analysis Error: {e}")
            return {
                "overall_score": 0,
                "ats_compatibility": "Low",
                "pass_probability": 0,
                "feedback": {
                    "keywords": {"score": 0, "found": [], "missing": [], "match_analysis": "Error analyzing keywords", "keyword_density": 0},
                    "formatting": {"score": 0, "suggestions": ["Could not analyze formatting"], "issues": []},
                    "content_quality": {"score": 0, "tips": ["Could not evaluate content"], "quantifiable_achievements": 0, "action_verbs_count": 0},
                    "contact_info": {"score": 0, "has_email": False, "has_phone": False, "has_linkedin": False, "has_github": False, "recommendations": []},
                    "personal_branding": {"score": 0, "has_summary": False, "summary_quality": "Missing", "tips": []}
                },
                "priority_fixes": ["Please try again later. The AI service is currently unavailable."],
                "strengths": [],
                "competitive_analysis": "Unable to analyze",
                "estimated_ranking": "Below Average"
            }

    async def generate_optimized_resume(self, user_data: Dict, current_skills: List[str]) -> str:
        """Generate a professionally formatted resume content in Markdown"""
        # Clean current_skills to just names if they are objects
        skill_names = []
        for s in current_skills:
            if isinstance(s, dict):
                skill_names.append(s.get("name", s.get("skill_name", "Unknown Skill")))
            else:
                skill_names.append(str(s))

        prompt = f"""
        Create a professional, modern resume for the following user using their profile and latest skill set.
        
        USER PROFILE:
        - Name: {user_data.get('name')}
        - Target Role: {user_data.get('target_role', 'Software Professional')}
        - Education: {user_data.get('education', 'Not specified')}
        - Experience: {user_data.get('experience_years', 0)} years
        - Latest Skills: {', '.join(skill_names)}
        
        FORMATTING REQUIREMENTS:
        1. Use clean, professional Markdown.
        2. Professional Summary: 2-3 sentences highlighting their readiness for the target role.
        3. Technical Skills: Group skills into logical categories (e.g., Languages, Frameworks, Tools).
        4. Experience/Projects: Since they are learning, emphasize 2-3 high-impact project ideas that utilize their new skills: {', '.join(skill_names[:5])}.
        5. Education: List their specified education.
        
        The resume should be ATS-friendly and use strong action verbs.
        Return ONLY the Markdown content.
        """
        
        if not self.client:
            print("❌ [AI SERVICE] Cannot generate resume: client not initialized (missing API key)")
            return f"# {user_data.get('name', 'User')}\n\n## Professional Profile\nA dedicated professional skilled in {', '.join(skill_names[:5])}.\n\n## Skills\n{', '.join(skill_names)}\n\n*Note: Full AI optimization currently unavailable. Please check backend configuration.*"

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7
            )
            
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Error generating resume: {e}")
            return f"# {user_data.get('name')}\n\n## Professional Profile\nA dedicated professional skilled in {', '.join(skill_names[:5])}.\n\n## Skills\n{', '.join(skill_names)}"

    async def generate_project_plan(self, project_title: str, description: str, technologies: List[str], difficulty: str) -> Dict:
        """Generate a project implementation plan/milestones"""
        prompt = f"""
        Act as a Senior Technical Architect. Create a logical, step-by-step implementation plan for the following project:
        
        Project: {project_title}
        Description: {description}
        Technologies: {', '.join(technologies)}
        Skill Level: {difficulty}
        
        Break this project into 5 key milestones. For each milestone provide:
        1. Title
        2. Key Tasks (3-4 bullet points)
        3. Estimated hours to complete
        
        Return ONLY a JSON object with this EXACT structure:
        {{
            "milestones": [
                {{
                    "title": "Milestone Name",
                    "tasks": ["Task 1", "Task 2", "Task 3"],
                    "estimated_hours": <number>
                }}
            ],
            "estimated_total_hours": <number>,
            "technical_challenges": ["Challenge 1", "Challenge 2"]
        }}
        """
        
        if not self.client:
            return {
                "milestones": [
                    {"title": "Initial Setup", "tasks": ["Setup environment", "Initialize project", "Install dependencies"], "estimated_hours": 4},
                    {"title": "Core Logic", "tasks": ["Implement main components", "Basic functionality"], "estimated_hours": 12}
                ],
                "estimated_total_hours": 16,
                "technical_challenges": ["Project architecture", "Data handling"]
            }

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                response_format={"type": "json_object"}
            )
            
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            print(f"Plan Generation Error: {e}")
            return {
                "milestones": [{"title": "Phase 1: Research", "tasks": ["Analyze requirements", "Explore APIs"], "estimated_hours": 2}],
                "estimated_total_hours": 2,
                "technical_challenges": ["Connectivity"]
            }

# Create singleton instance
ai_service = AIService()

# Export individual functions for easier imports
async def generate_project_ideas(skill_level: str, focus_areas: List[str], user_skills: List[str], roadmaps: List[Dict], count: int = 3):
    return await ai_service.generate_project_ideas(skill_level, focus_areas, user_skills, roadmaps, count)