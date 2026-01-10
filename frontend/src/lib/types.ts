export interface User {
    _id: string;
    email: string;
    name: string;
    role: 'student' | 'admin';
    profile_completed: boolean;
    has_resume: boolean;
    resume_filename?: string;
    target_role_id?: string;
    current_skills: UserSkill[];
    interests?: string[];
    available_hours_per_week?: number;
    phone_number?: string;
    linkedin_url?: string;
    github_url?: string;
    created_at?: string;
    updated_at?: string;
}

export interface UserSkill {
    skill_id: string;
    name?: string;
    category?: string;
    proficiency: string;
    added_at?: string;
}

export interface Skill {
    _id: string;
    name: string;
    category: string;
    description?: string;
}

export interface CareerRole {
    _id: string;
    title: string;
    description: string;
    required_skills: string[];
    recommended_skills: string[];
    average_learning_hours: number;
    difficulty_level: string;
}

export interface Roadmap {
    _id: string;
    user_id: string;
    title: string;
    target_role: string;
    description: string;
    modules: Module[];
    progress_percentage: number;
    estimated_total_duration: string;
    created_at: string;
    updated_at: string;
}

export interface Module {
    _id: string;
    title: string;
    description: string;
    week_number: number;
    completed: boolean;
    resources: Resource[];
}

export interface Resource {
    _id: string;
    title: string;
    url: string;
    type: string;
    description: string;
    duration_minutes: number;
    status: 'locked' | 'unlocked' | 'in_progress' | 'completed' | 'skipped';
    time_spent_seconds: number;
    opened_at?: string;
}

export interface SkillGapAnalysis {
    current_skills: string[];
    required_skills: string[];
    skill_gaps: string[];
    matching_skills: string[];
    match_percentage: number;
}
