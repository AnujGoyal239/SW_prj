import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/admin/sms
 * List all SMS logs with patient info
 */
export async function GET() {
  try {
    const logs = await prisma.sMSLog.findMany({
      include: {
        token: {
          select: {
            tokenNumber: true,
            patientName: true,
            department: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 100 // Last 100 logs
    });
    
    return NextResponse.json(logs);
  } catch (error) {
    console.error('Error fetching SMS logs:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
