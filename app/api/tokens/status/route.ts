import { NextRequest, NextResponse } from 'next/server';
import { getQueuePosition, calculateWaitTime } from '@/lib/services/token-service';
import prisma from '@/lib/prisma';

/**
 * GET /api/tokens/status
 * Query parameters: tokenNumber OR (type=department & id=departmentId)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tokenNumber = searchParams.get('tokenNumber');
    const type = searchParams.get('type');
    const id = searchParams.get('id');

    // Case 1: Fetching list for a department (Staff Dashboard)
    if (type === 'department' && id) {
      if (id === 'undefined' || id === 'null') {
         return NextResponse.json({ success: true, tokens: [] });
      }

      const tokens = await prisma.token.findMany({
        where: {
          queue: {
            departmentId: id,
            date: {
              gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
          },
          status: {
            in: ['WAITING', 'CALLED', 'SERVING']
          }
        },
        orderBy: [
          { isPriority: 'desc' },
          { tokenSequence: 'asc' }
        ]
      });

      return NextResponse.json({ success: true, tokens });
    }

    // Case 2: Specific token status (Patient Status)
    if (!tokenNumber) {
      return NextResponse.json(
        { success: false, error: 'Token number or Department ID is required' },
        { status: 400 }
      );
    }

    // Normalize token number (handle case and common delimiters like _ or space)
    const normalizedToken = tokenNumber.toUpperCase().replace(/[_\s]/g, '-');

    // Find the token
    const token = await prisma.token.findFirst({
      where: {
        tokenNumber: {
          equals: normalizedToken,
          mode: 'insensitive'
        },
        status: {
          in: ['WAITING', 'CALLED', 'SERVING']
        }
      },
      include: {
        queue: {
          include: {
            department: true
          }
        },
        counter: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Token not found or already completed' },
        { status: 404 }
      );
    }

    // Get position and wait time
    const position = await getQueuePosition(token.id);
    const waitTime = calculateWaitTime(position, token.queue.department.avgServiceTimeMinutes || 15);

    return NextResponse.json({
      success: true,
      token: {
        id: token.id,
        token_number: token.tokenNumber,
        status: token.status,
        patient_name: token.patientName,
        department_name: token.queue.department.name,
        department_code: token.queue.department.code,
        counter_code: token.counter?.counterCode || '--',
        created_at: token.createdAt,
      },
      queue_position: position,
      estimated_wait_minutes: waitTime,
    });

  } catch (error) {
    console.error('[API ERROR - Token Status]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
