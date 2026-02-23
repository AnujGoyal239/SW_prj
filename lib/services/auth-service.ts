// Authentication Service - Prisma version

import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { StaffRole } from '@prisma/client';

// Hash password
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

// Compare password
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Staff login
export async function loginStaff(email: string, password: string) {
  try {
    // Get staff by email
    const staff = await prisma.staff.findUnique({
      where: { email, isActive: true },
      include: {
        department: {
          select: { id: true, name: true, code: true },
        },
      },
    });

    if (!staff) {
      return { staff: null, error: 'Invalid credentials' };
    }

    // Verify password
    const isValid = await comparePassword(password, staff.passwordHash);
    if (!isValid) {
      return { staff: null, error: 'Invalid credentials' };
    }

    // Remove password_hash from response
    const { passwordHash, ...staffWithoutPassword } = staff;

    return { staff: staffWithoutPassword };
  } catch (error) {
    console.error('[LOGIN ERROR]:', error);
    return { staff: null, error: 'Internal server error' };
  }
}

// Check permission
export function checkPermission(role: StaffRole, requiredPermission: string): boolean {
  const PERMISSIONS: Record<StaffRole, string[]> = {
    [StaffRole.SUPER_ADMIN]: [
      'view_all_queues',
      'manage_queues',
      'view_analytics',
      'manage_departments',
      'manage_staff',
      'manage_settings',
      'generate_reports',
      'call_next_patient',
      'update_token_status',
    ],
    [StaffRole.ADMIN]: [
      'view_all_queues',
      'manage_queues',
      'view_analytics',
      'generate_reports',
      'call_next_patient',
      'update_token_status',
    ],
    [StaffRole.OPERATOR]: [
      'view_assigned_queue',
      'manage_assigned_queue',
      'call_next_patient',
      'update_token_status',
    ],
    [StaffRole.VIEWER]: ['view_assigned_queue'],
  };

  const rolePermissions = PERMISSIONS[role] || [];
  return rolePermissions.includes(requiredPermission);
}
