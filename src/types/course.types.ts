export type LessonType = 'video' | 'pdf' | 'text' | 'image' | 'quiz';

export interface Lesson {
  id: string;
  title: string;
  lesson_type: LessonType;
  duration_minutes: number;
  is_mandatory: boolean;
  completed: boolean;
  video_url?: string;
  pdf_url?: string;
  content?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: Lesson[];
  completed_lessons: number;
  total_lessons: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  thumbnail_url?: string;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  estimated_duration_minutes: number;
  passing_score: number;
  certificate_enabled: boolean;
  progress_percentage: number;
  status: 'not_started' | 'in_progress' | 'completed';
  modules?: CourseModule[];
}
