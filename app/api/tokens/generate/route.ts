// API Route: Generate Token (POST /api/tokens/generate) - Prisma version

import { NextRequest, NextResponse } from 'next/server';
import { generateToken, getQueuePosition, calculateWaitTime } from '@/lib/services/token-service';
import { sendTokenGeneratedSMS, logSMS, SMS_TEMPLATES } from '@/lib/services/sms-service';
import { isValidPhoneNumber, formatPhoneNumber } from '@/lib/utils';
import prisma from '@/lib/prisma';
import { SmsType, SmsStatus } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validation
    if (!body.patient_name || body.patient_name.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Invalid patient name' },
        { status: 400 }
      );
    }
    
    if (!body.patient_phone || !isValidPhoneNumber(body.patient_phone)) {
      return NextResponse.json(
        { success: false, error: 'Invalid phone number (10 digits required)' },
        { status: 400 }
      );
    }
    
    if (!body.department_id) {
      return NextResponse.json(
        { success: false, error: 'Department is required. Please select a department.' },
        { status: 400 }
      );
    }

    // Format phone
    const formattedPhone = formatPhoneNumber(body.patient_phone);
    
    // Generate token - ensure patient_age is a number if provided
    const { token, error } = await generateToken({
      patient_name: body.patient_name,
      patient_phone: formattedPhone,
      patient_age: body.patient_age ? parseInt(body.patient_age.toString()) : undefined,
      visit_reason: body.visit_reason,
      department_id: body.department_id,
      is_priority: body.is_priority || false,
    });

    if (error || !token) {
      console.error('[TOKEN GEN ERROR]:', error);
      return NextResponse.json(
        { success: false, error: error || 'Failed to generate token' },
        { status: 400 }
      );
    }

    // Get department info
    const dept = await prisma.department.findUnique({
      where: { id: body.department_id },
      select: { name: true, code: true, avgServiceTimeMinutes: true },
    });

    // Get counter info
    const counter = await prisma.counter.findUnique({
      where: { id: token.counterId! },
      select: { counterCode: true },
    });

    // Calculate position and wait time
    const position = await getQueuePosition(token.id);
    const waitTime = calculateWaitTime(position, dept?.avgServiceTimeMinutes || 15);

    // Get the message content for logging
    const smsMessage = SMS_TEMPLATES.TOKEN_GENERATED(token.tokenNumber, position, waitTime);

    // Send SMS (async, don't wait)
    sendTokenGeneratedSMS(
      formattedPhone,
      token.tokenNumber,
      position,
      waitTime
    ).then((result) => {
      logSMS({
        tokenId: token.id,
        phone: formattedPhone,
        message: smsMessage,
        smsType: SmsType.TOKEN_GENERATED,
        status: result.success ? SmsStatus.SENT : SmsStatus.FAILED,
        messageId: result.messageId,
        errorMessage: result.error,
      });
    }).catch(err => {
      console.error('[SMS SEND ERROR]:', err);
    });

    return NextResponse.json({
      success: true,
      token: {
        id: token.id,
        token_number: token.tokenNumber,
        token_sequence: token.tokenSequence,
        patient_name: token.patientName,
        patient_phone: token.patientPhone,
        department_name: dept?.name || '',
        department_code: dept?.code || '',
        counter_code: counter?.counterCode || '',
        status: token.status,
        created_at: token.createdAt.toISOString(),
      },
      queue_position: position,
      estimated_wait_minutes: waitTime,
    });
    
  } catch (error) {
    console.error('[API ERROR - Generate Token]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
