export type QuestionType = 'single_choice' | 'multiple_choice' | 'true_false' | 'fill_blank';

export interface QuizOption {
  id: string;
  option_text: string;
  is_correct?: boolean;
}

export interface QuizQuestion {
  id: string;
  question_text: string;
  question_type: QuestionType;
  marks: number;
  options: QuizOption[];
  image_url?: string;
}

export interface Quiz {
  id: string;
  course_id: string;
  title: string;
  description: string;
  time_limit_minutes: number;
  passing_score: number;
  max_attempts: number;
  questions: QuizQuestion[];
  attempts_used: number;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  attempt_number: number;
  score: number;
  percentage: number;
  passed: boolean;
  time_taken_seconds: number;
  submitted_at: string;
  answers: { question_id: string; selected_option_ids: string[]; is_correct: boolean }[];
}
