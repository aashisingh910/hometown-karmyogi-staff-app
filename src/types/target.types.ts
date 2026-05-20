export type PeriodType = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
export type TargetStatus = 'not_started' | 'in_progress' | 'achieved' | 'missed' | 'exceeded';

export interface Target {
  id: string;
  target_type: string;
  metric_type: string;
  category: string;
  period_type: PeriodType;
  period_start: string;
  period_end: string;
  target_value: number;
  achieved_value: number;
  achievement_percentage: number;
  status: TargetStatus;
  unit: string;
}

export interface TargetSummary {
  period_type: PeriodType;
  period_label: string;
  overall_percentage: number;
  targets: Target[];
}
