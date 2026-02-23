import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get basic counts
    const totalDepartments = await prisma.department.count({ where: { isActive: true } });
    const totalStaff = await prisma.staff.count();
    
    // Get stats for today
    const tokensToday = await prisma.token.count({
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    const servedToday = await prisma.token.count({
      where: {
        status: 'SERVED',
        createdAt: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    const activeQueues = await prisma.queue.findMany({
      where: {
        date: { gte: today, lt: tomorrow }
      },
      include: {
        department: true,
        _count: {
          select: { tokens: true }
        }
      }
    });

    // Calculate wait times (average per department today)
    // For simplicity, we'll return mock trends or basic aggregates
    const stats = {
      overview: [
        { name: 'Total Tokens', value: tokensToday, trend: '+12%', color: 'primary' },
        { name: 'Served Patients', value: servedToday, trend: '+8%', color: 'success' },
        { name: 'Active Depts', value: totalDepartments, trend: '0', color: 'slate' },
        { name: 'Staff Online', value: totalStaff, trend: '+2', color: 'amber' },
      ],
      departmentStats: activeQueues.map((q: any) => ({
        id: q.department.id,
        name: q.department.name,
        total: q._count.tokens,
        waitTime: q.avgWaitTimeMinutes || 0,
        load: Math.min(100, (q._count.tokens / 50) * 100) // Mock load percentage
      })),
      hourlyTraffic: [
        { hour: '08:00', tokens: 12 },
        { hour: '10:00', tokens: 45 },
        { hour: '12:00', tokens: 38 },
        { hour: '14:00', tokens: 25 },
        { hour: '16:00', tokens: 18 },
      ]
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('[API ERROR - Dashboard Analytics]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
