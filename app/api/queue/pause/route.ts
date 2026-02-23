import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * POST /api/queue/pause
 * Pause a queue with a message
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { queueId, message } = body;

    if (!queueId) {
      return NextResponse.json({ error: 'Queue ID is required' }, { status: 400 });
    }

    const queue = await prisma.queue.update({
      where: { id: queueId },
      data: {
        isPaused: true,
        pauseMessage: message || 'Queue is temporarily paused.',
      },
    });

    return NextResponse.json({ success: true, queue });
  } catch (error) {
    console.error('Error pausing queue:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
