// API Route: Call Next Patient (POST /api/queue/call-next) - Prisma version

import { NextRequest, NextResponse } from 'next/server';
import { callNextPatient } from '@/lib/services/token-service';
import { sendYourTurnSMS, logSMS } from '@/lib/services/sms-service';
import prisma from '@/lib/prisma';
import { SmsType, SmsStatus } from '@prisma/client';

// Helper to get staff from session
function getStaffFromSession(request: NextRequest): { staffId: string; email: string } | null {
  try {
    const sessionCookie = request.cookies.get('mediqueue_session');
    if (!sessionCookie) return null;
    
    const session = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    return session;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = getStaffFromSession(request);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { queue_id, counter_id } = await request.json();

    if (!queue_id || !counter_id) {
      return NextResponse.json(
        { success: false, error: 'Queue ID and Counter ID are required' },
        { status: 400 }
      );
    }

    // Call next patient
    const { token, error } = await callNextPatient(queue_id, counter_id, session.staffId);

    if (error || !token) {
      return NextResponse.json(
        { success: true, token: null, message: error || 'No more patients in queue' }
      );
    }

    // Get counter info for SMS
    const counter = await prisma.counter.findUnique({
      where: { id: counter_id },
      select: { counterCode: true },
    });

    const counterName = `Counter ${counter?.counterCode || ''}`;

    // Send "Your Turn" SMS
    sendYourTurnSMS(
      token.patientPhone,
      token.tokenNumber,
      counterName
    ).then((result) => {
      logSMS({
        tokenId: token.id,
        phone: token.patientPhone,
        message: `Your turn - ${token.tokenNumber}`,
        smsType: SmsType.YOUR_TURN,
        status: result.success ? SmsStatus.SENT : SmsStatus.FAILED,
        messageId: result.messageId,
        errorMessage: result.error,
      });
    });

    return NextResponse.json({
      success: true,
      token,
    });
    
  } catch (error) {
    console.error('[API ERROR - Call Next]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
