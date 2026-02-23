// Application Models and DTOs

import { TokenStatus } from './database';

// =====================================================
// REQUEST MODELS
// =====================================================

export interface TokenGenerationRequest {
  patient_name: string;
  patient_phone: string;
  patient_age?: number;
  visit_reason?: string;
  department_id: string;
  is_priority?: boolean;
}

export interface TokenStatusRequest {
  token_number?: string;
  phone?: string;
}

export interface CallNextRequest {
  queue_id: string;
  counter_id: string;
}

export interface UpdateTokenStatusRequest {
  token_id: string;
  status: TokenStatus;
}

export interface PauseQueueRequest {
  queue_id: string;
  pause_message?: string;
  resume_time?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// =====================================================
// RESPONSE MODELS
// =====================================================

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface TokenGenerationResponse {
  success: boolean;
  token?: {
    id: string;
    token_number: string;
    token_sequence: number;
    patient_name: string;
    patient_phone: string;
    department_name: string;
    department_code: string;
    counter_code: string;
    status: TokenStatus;
    created_at: string;
  };
  queue_position?: number;
  estimated_wait_minutes?: number;
  error?: string;
}

export interface TokenStatusResponse {
  success: boolean;
  token?: {
    token_number: string;
    patient_name: string;
    department_name: string;
    status: TokenStatus;
    queue_position: number;
    total_waiting: number;
    current_serving?: string;
    estimated_wait_minutes: number;
    created_at: string;
  };
  error?: string;
}

export interface QueueStatusResponse {
  success: boolean;
  queue?: {
    id: string;
    department_name: string;
    department_code: string;
    is_paused: boolean;
    pause_message?: string;
    current_serving?: string;
    waiting_count: number;
    tokens: Array<{
      token_number: string;
      patient_name: string;
      status: TokenStatus;
      is_priority: boolean;
      created_at: string;
    }>;
  };
  error?: string;
}

export interface LoginResponse {
  success: boolean;
  staff?: {
    id: string;
    name: string;
    email: string;
    role: string;
    department_id?: string;
    department_name?: string;
  };
  token?: string;
  error?: string;
}

export interface DashboardStats {
  today_tokens: number;
  today_served: number;
  today_waiting: number;
  today_no_show: number;
  avg_wait_time: number;
  departments: Array<{
    name: string;
    code: string;
    total_tokens: number;
    waiting_count: number;
    is_paused: boolean;
  }>;
}

// =====================================================
// UTILITY TYPES
// =====================================================

export interface ValidationResult {
  valid: boolean;
  errors?: Record<string, string>;
  error?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface DateRangeParams {
  start_date: string;
  end_date: string;
}
