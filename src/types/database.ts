export type UserRole = 'user' | 'admin';
export type UserMode = 'sinau' | 'makarya';
export type SumelehLevel = 'hijau' | 'kuning' | 'merah';

export interface Institution {
  id: string;
  name: string;
  type: 'sekolah' | 'kampus' | 'perusahaan';
  invite_code: string;
  alert_threshold: number;
  created_at: string;
}

export interface Group {
  id: string;
  institution_id: string;
  name: string;
  created_at: string;
}

export interface Profile {
  id: string;
  role: UserRole;
  mode: UserMode;
  display_name: string;
  email: string | null;
  institution_id: string | null;
  group_id: string | null;
  is_active: boolean;
  consent_at: string | null;
  created_at: string;
}

export interface Checkin {
  id: string;
  user_id: string;
  date: string;
  mood: number;
  sleep_hours: number;
  screen_hours: number;
  workload_value: number;
  score: number;
  level: SumelehLevel;
  created_at: string;
}

export interface PssResult {
  id: string;
  user_id: string;
  answers: number[];
  total_score: number;
  taken_at: string;
}

export interface RecoveryPlan {
  id: string;
  user_id: string;
  level: SumelehLevel;
  steps: Array<{
    day: number;
    title: string;
    description: string;
  }>;
  created_at: string;
}

export interface RecoveryStepDone {
  id: string;
  plan_id: string;
  user_id: string;
  step_index: number;
  done_at: string;
}

export interface HelpDirectoryItem {
  id: string;
  institution_id: string | null;
  name: string;
  type: string;
  contact: string;
  hours: string;
  created_at: string;
}

export interface ContentItem {
  id: string;
  institution_id: string | null;
  kind: 'tip' | 'jeda' | 'rencana';
  title: string;
  body: string;
  mode: 'sinau' | 'makarya' | 'semua';
  level: SumelehLevel | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  admin_id: string;
  institution_id: string | null;
  action: string;
  target: string;
  created_at: string;
}

export interface ConsentShare {
  id: string;
  user_id: string;
  institution_id: string | null;
  shared_with: string;
  scope: string;
  summary_snapshot: Record<string, unknown> | null;
  granted_at: string;
  revoked_at: string | null;
}
