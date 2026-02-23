import prisma from '@/lib/prisma';
import { getTodayDate } from '@/lib/utils';

/**
 * Analytics Service
 * Handles calculation of hospital-wide statistics and performance metrics
 */

export async function getDailyStats(date: string = getTodayDate()) {
  const targetDate = new Date(date);
  const nextDay = new Date(targetDate);
  nextDay.setDate(nextDay.getDate() + 1);

  // Fetch token counts by status for the given day
  const stats = await prisma.token.groupBy({
    by: ['status'],
    where: {
      createdAt: {
        gte: targetDate,
        lt: nextDay
      }
    },
    _count: true
  });

  // Calculate average wait time (simplified)
  // In a real system, we'd subtract calledAt from createdAt
  const servedTokens = await prisma.token.findMany({
    where: {
      status: 'SERVED',
      createdAt: { gte: targetDate, lt: nextDay },
      servedAt: { not: null }
    },
    select: {
      createdAt: true,
      servedAt: true
    }
  });

  let avgWaitMinutes = 0;
  if (servedTokens.length > 0) {
    const totalWait = servedTokens.reduce((acc, t) => {
      const wait = (t.servedAt!.getTime() - t.createdAt.getTime()) / (1000 * 60);
      return acc + wait;
    }, 0);
    avgWaitMinutes = Math.round(totalWait / servedTokens.length);
  }

  return {
    date,
    totalTokens: stats.reduce((acc, s) => acc + s._count, 0),
    byStatus: stats.map(s => ({ status: s.status, count: s._count })),
    avgWaitMinutes
  };
}

export async function getDepartmentLoad(date: string = getTodayDate()) {
  const targetDate = new Date(date);
  const nextDay = new Date(targetDate);
  nextDay.setDate(nextDay.getDate() + 1);

  const load = await prisma.department.findMany({
    where: { isActive: true },
    include: {
      queues: {
        where: {
          date: targetDate
        },
        include: {
          _count: {
            select: { tokens: true }
          },
          tokens: {
            where: { status: 'WAITING' },
            _count: true
          }
        }
      }
    }
  });

  return load.map(dept => ({
    id: dept.id,
    name: dept.name,
    code: dept.code,
    totalToday: dept.queues[0]?._count.tokens || 0,
    waitingNow: dept.queues[0]?.tokens.length || 0
  }));
}
