// API Route: Get Active Departments (GET /api/departments) - Prisma version

import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const departments = await prisma.department.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
        avgServiceTimeMinutes: true,
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({
      success: true,
      departments,
    });
    
  } catch (error) {
    console.error('[API ERROR - Departments]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
