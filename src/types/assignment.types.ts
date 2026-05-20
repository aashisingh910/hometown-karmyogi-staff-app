export type AssignmentType =
  | 'text'
  | 'pdf_upload'
  | 'image_upload'
  | 'checklist'
  | 'store_audit'
  | 'product_knowledge';

export type AssignmentStatus =
  | 'assigned'
  | 'in_progress'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'resubmission_required'
  | 'overdue';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Assignment {
  id: string;
  title: string;
  description: string;
  assignment_type: AssignmentType;
  priority: Priority;
  due_date: string;
  assigned_by_name: string;
  status: AssignmentStatus;
  attachments: string[];
  submission_text?: string;
  submission_files?: string[];
  manager_remarks?: string;
  created_at: string;
  updated_at: string;
}
