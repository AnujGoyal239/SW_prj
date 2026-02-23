import { NextRequest, NextResponse } from 'next/server';
import { getDailyStats, getDepartmentLoad } from '@/lib/services/analytics-service';

/**
 * GET /api/analytics/daily
 * Get hospital-wide analytics for a specific date
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || undefined;

    const [stats, load] = await Promise.all([
      getDailyStats(date),
      getDepartmentLoad(date)
    ]);

    return NextResponse.json({
      success: true,
      stats,
      departments: load
    });
  } catch (error) {
    console.error('[DAILY ANALYTICS API ERROR]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
