// API Route: Staff Login (POST /api/auth/login)

import { NextRequest, NextResponse } from 'next/server';
import { loginStaff } from '@/lib/services/auth-service';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const { staff, error } = await loginStaff(email, password);

    if (error || !staff) {
      return NextResponse.json(
        { success: false, error: error || 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Get department name if assigned using Prisma (replacing supabaseAdmin)
    let departmentName = null;
    if (staff.departmentId) {
      const dept = await prisma.department.findUnique({
        where: { id: staff.departmentId },
        select: { name: true }
      });
      departmentName = dept?.name;
    }

    // Create session token (simplified - in production use JWT)
    const sessionToken = Buffer.from(JSON.stringify({ staffId: staff.id, email: staff.email })).toString('base64');

    // Set cookie
    const response = NextResponse.json({
      success: true,
      staff: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        departmentId: staff.departmentId,
        departmentName: departmentName,
      },
    });

    response.cookies.set('mediqueue_session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
    
  } catch (error) {
    console.error('[API ERROR - Login]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
