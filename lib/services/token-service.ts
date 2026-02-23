// Token Service - Prisma ORM version

import prisma from '@/lib/prisma';
import { TokenStatus } from '@prisma/client';
import { generateTokenNumber, getTodayDate } from '@/lib/utils';

// Get or create today's queue for a department
export async function getTodayQueue(departmentId: string) {
  const today = getTodayDate();

  // Try to get existing queue
  let queue = await prisma.queue.findUnique({
    where: {
      departmentId_date: {
        departmentId,
        date: new Date(today),
      },
    },
  });

  // Create new queue if it doesn't exist
  if (!queue) {
    queue = await prisma.queue.create({
      data: {
        departmentId,
        date: new Date(today),
        currentTokenNumber: 0,
        isPaused: false,
      },
    });
  }

  return queue;
}

// Get next available counter for department
export async function getNextAvailableCounter(departmentId: string) {
  const counter = await prisma.counter.findFirst({
    where: {
      departmentId,
      isActive: true,
    },
  });

  return counter;
}

// Generate new token
export async function generateToken(params: {
  patient_name: string;
  patient_phone: string;
  patient_age?: number;
  visit_reason?: string;
  department_id: string;
  is_priority?: boolean;
}) {
  try {
    // Get department
    const department = await prisma.department.findUnique({
      where: { id: params.department_id, isActive: true },
    });

    if (!department) {
      return { token: null, error: 'Invalid department' };
    }

    // Get/create queue
    const queue = await getTodayQueue(params.department_id);
    if (!queue) {
      return { token: null, error: 'Failed to create queue' };
    }

    // Check if paused
    if (queue.isPaused) {
      return { token: null, error: `Queue paused. ${queue.pauseMessage || ''}` };
    }

    // Get counter
    const counter = await getNextAvailableCounter(params.department_id);
    if (!counter) {
      return { token: null, error: 'No active counter available' };
    }

    // Generate token number
    const nextSequence = queue.currentTokenNumber + 1;
    const tokenNumber = generateTokenNumber(
      department.code,
      counter.counterCode,
      nextSequence
    );

    // Create token and update queue in a transaction
    const token = await prisma.$transaction(async (tx: any) => {
      const newToken = await tx.token.create({
        data: {
          queueId: queue.id,
          counterId: counter.id,
          tokenNumber,
          tokenSequence: nextSequence,
          patientName: params.patient_name,
          patientPhone: params.patient_phone,
          patientAge: params.patient_age,
          visitReason: params.visit_reason,
          status: 'WAITING',
          isPriority: params.is_priority || false,
        },
      });

      await tx.queue.update({
        where: { id: queue.id },
        data: { currentTokenNumber: nextSequence },
      });

      return newToken;
    });

    return { token };
  } catch (error: any) {
    console.error('[TOKEN SERVICE ERROR]:', error);
    return { token: null, error: 'Internal server error' };
  }
}

// Get queue position for a token
export async function getQueuePosition(tokenId: string): Promise<number> {
  const token = await prisma.token.findUnique({
    where: { id: tokenId },
    select: { queueId: true, tokenSequence: true, status: true },
  });

  if (!token || token.status !== TokenStatus.WAITING) {
    return 0;
  }

  const count = await prisma.token.count({
    where: {
      queueId: token.queueId,
      status: TokenStatus.WAITING,
      tokenSequence: { lt: token.tokenSequence },
    },
  });

  return count + 1;
}

// Calculate wait time
export function calculateWaitTime(position: number, avgServiceTime: number): number {
  if (position <= 0) return 0;
  
  const baseWaitTime = (position - 1) * avgServiceTime;
  const buffer = baseWaitTime * 0.2; // 20% buffer
  
  return Math.ceil(baseWaitTime + buffer);
}

// Call next patient
export async function callNextPatient(
  queueId: string,
  counterId: string,
  staffId: string
) {
  try {
    // Check if queue is paused
    const queue = await prisma.queue.findUnique({
      where: { id: queueId },
      select: { isPaused: true },
    });

    if (queue?.isPaused) {
      return { token: null, error: 'Queue is paused' };
    }

    // Use transaction for atomicity
    const result = await prisma.$transaction(async (tx: any) => {
      // Mark current serving token as served
      await tx.token.updateMany({
        where: {
          counterId: (counterId && counterId.length === 36) ? counterId : undefined,
          status: 'SERVING',
        },
        data: {
          status: 'SERVED',
          servedAt: new Date(),
          servedByStaffId: staffId,
        },
      });

      // Get next waiting token (priority first, then sequence)
      const nextToken = await tx.token.findFirst({
        where: {
          queueId,
          status: 'WAITING',
        },
        orderBy: [
          { isPriority: 'desc' },
          { tokenSequence: 'asc' },
        ],
      });

      if (!nextToken) {
        return { token: null, error: 'No more patients in queue' };
      }

      // Update token to called
      const updatedToken = await tx.token.update({
        where: { id: nextToken.id },
        data: {
          status: 'CALLED',
          calledAt: new Date(),
          counterId: (counterId && counterId.length === 36) ? counterId : null,
        },
      });

      return { token: updatedToken };
    });

    return result;
  } catch (error) {
    console.error('[CALL NEXT ERROR]:', error);
    return { token: null, error: 'Internal server error' };
  }
}
