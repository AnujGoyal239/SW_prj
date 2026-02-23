import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/queue/current
 * Returns the current queue state for all departments
 * Rich version for both Public Display and Staff Dashboard
 */
export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get all active departments with their daily queues
    const departments = await prisma.department.findMany({
      where: { isActive: true },
      include: {
        queues: {
          where: {
            date: {
              gte: today,
            },
          },
          include: {
            tokens: {
              where: {
                status: {
                  in: ['CALLED', 'SERVING']
                }
              },
              orderBy: {
                updatedAt: 'desc',
              },
              include: {
                counter: true,
              },
            },
          },
        },
      },
      orderBy: {
        name: 'asc'
      }
    });

    const displayData = departments.map(dept => {
      const queue = dept.queues && dept.queues.length > 0 ? dept.queues[0] : null;
      
      return {
        id: queue?.id || `no-queue-${dept.id}`,
        date: queue?.date || today.toISOString(),
        currentTokenNumber: queue?.currentTokenNumber || 0,
        isPaused: queue?.isPaused || false,
        pauseMessage: queue?.pauseMessage || null,
        department: {
          id: dept.id,
          name: dept.name,
          code: dept.code
        },
        tokens: queue?.tokens || [],
        // Legacy fields for public display
        currentToken: queue?.tokens[0]?.tokenNumber || '--',
        counter: queue?.tokens[0]?.counter?.name || '--',
        isActive: !!queue?.tokens[0]
      };
    });

    return NextResponse.json(displayData);
  } catch (error) {
    console.error('Error fetching current queue status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
