import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

/**
 * GET /api/admin/staff
 * List all staff members with their departments
 */
export async function GET() {
  try {
    const staff = await prisma.staff.findMany({
      include: {
        department: {
          select: { name: true, code: true }
        }
      },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(staff);
  } catch (error) {
    console.error('Error fetching staff:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * POST /api/admin/staff
 * Create a new staff member
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Basic validation
    if (!body.name || !body.email || !body.password) {
      return NextResponse.json({ error: 'Name, Email, and Password are required' }, { status: 400 });
    }

    // Check if user exists
    const existing = await prisma.staff.findUnique({
      where: { email: body.email }
    });

    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(body.password, 10);

    const staff = await prisma.staff.create({
      data: {
        name: body.name,
        email: body.email,
        passwordHash: hashedPassword,
        role: body.role || 'OPERATOR',
        departmentId: body.departmentId || null,
        isActive: body.isActive !== undefined ? body.isActive : true,
      },
    });

    return NextResponse.json({ id: staff.id, name: staff.name, email: staff.email });
  } catch (error) {
    console.error('Error creating staff member:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/staff
 * Update an existing staff member
 */
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, password, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: 'Staff ID is required' }, { status: 400 });
    }

    const updateData: any = { ...data };
    
    // Update password if provided
    if (password) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }

    const staff = await prisma.staff.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ id: staff.id, name: staff.name });
  } catch (error) {
    console.error('Error updating staff member:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/staff
 * Deactivate a staff member
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Staff ID is required' }, { status: 400 });
    }

    const staff = await prisma.staff.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json(staff);
  } catch (error) {
    console.error('Error deactivating staff member:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
