import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * POST /api/queue/resume
 * Resume a paused queue
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { queueId } = body;

    if (!queueId) {
      return NextResponse.json({ error: 'Queue ID is required' }, { status: 400 });
    }

    const queue = await prisma.queue.update({
      where: { id: queueId },
      data: {
        isPaused: false,
        pauseMessage: null,
      },
    });

    return NextResponse.json({ success: true, queue });
  } catch (error) {
    console.error('Error resuming queue:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
