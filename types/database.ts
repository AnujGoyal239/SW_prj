// Database Types - Auto-generated from Supabase schema

export type TokenStatus = 'waiting' | 'called' | 'serving' | 'served' | 'no_show' | 'cancelled';

export type StaffRole = 'super_admin' | 'admin' | 'operator' | 'viewer';

export type SMSType = 'token_generated' | 'reminder' | 'your_turn' | 'queue_paused' | 'queue_resumed';

export type SMSStatus = 'pending' | 'sent' | 'failed' | 'delivered';

export interface Department {
  id: string;
  name: string;
  code: string;
  description: string | null;
  avg_service_time_minutes: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Counter {
  id: string;
  department_id: string;
  counter_number: number;
  counter_code: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Queue {
  id: string;
  department_id: string;
  date: string;
  current_token_number: number;
  is_paused: boolean;
  pause_message: string | null;
  resume_time: string | null;
  created_at: string;
  updated_at: string;
}

export interface Token {
  id: string;
  queue_id: string;
  counter_id: string | null;
  token_number: string;
  token_sequence: number;
  patient_name: string;
  patient_phone: string;
  patient_age: number | null;
  visit_reason: string | null;
  status: TokenStatus;
  is_priority: boolean;
  created_at: string;
  called_at: string | null;
  serving_at: string | null;
  served_at: string | null;
  sms_sent: boolean;
  sms_reminder_sent: boolean;
  sms_turn_sent: boolean;
  served_by_staff_id: string | null;
  updated_at: string;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: StaffRole;
  department_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SMSLog {
  id: string;
  token_id: string | null;
  phone: string;
  message: string;
  sms_type: SMSType;
  status: SMSStatus;
  message_id: string | null;
  error_message: string | null;
  created_at: string;
}

export interface DailyStatistic {
  id: string;
  department_id: string;
  date: string;
  total_tokens: number;
  total_served: number;
  total_no_show: number;
  avg_wait_time_minutes: number | null;
  peak_hour: number | null;
  created_at: string;
  updated_at: string;
}

// Extended types with JOIN data
export interface TokenWithDetails extends Token {
  department?: Department;
  counter?: Counter;
  queue?: Queue;
}

export interface QueueWithDetails extends Queue {
  department?: Department;
  tokens?: Token[];
  waiting_count?: number;
}

export interface StaffWithDepartment extends Omit<Staff, 'password_hash'> {
  department?: Department;
}
