// SMS Service - Updated for Prisma

import twilio from 'twilio';
import prisma from '@/lib/prisma';
import { SmsType, SmsStatus } from '@prisma/client';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const phoneNumber = process.env.TWILIO_PHONE_NUMBER;
const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
const smsEnabled = process.env.SMS_ENABLED === 'true';

let twilioClient: twilio.Twilio | null = null;

if (accountSid && authToken && smsEnabled) {
  twilioClient = twilio(accountSid, authToken);
}

// SMS Templates
export const SMS_TEMPLATES = {
  TOKEN_GENERATED: (tokenNumber: string, position: number, waitMinutes: number) =>
    `Thank you for using MediQueue! Your token is ${tokenNumber}. Queue position: #${position}. Estimated wait: ${waitMinutes} mins. Track live: ${process.env.NEXT_PUBLIC_APP_URL}/status`,

  YOUR_TURN: (tokenNumber: string, counterName: string) =>
    `MediQueue: Your turn! Token ${tokenNumber}. Proceed to ${counterName} now.`,

  REMINDER: (tokenNumber: string, patientsAhead: number) =>
    `MediQueue: ${patientsAhead} patients ahead (${tokenNumber}). Please return to waiting area.`,

  QUEUE_PAUSED: (tokenNumber: string, resumeTime: string) =>
    `MediQueue: Queue paused. Token ${tokenNumber} will be called after ${resumeTime}.`,

  QUEUE_RESUMED: (tokenNumber: string) =>
    `MediQueue: Queue resumed. Token ${tokenNumber}. Check your position.`,
};

export interface SMSResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

// Send SMS with retry logic
export async function sendSMS(
  to: string,
  message: string,
  retries: number = 3
): Promise<SMSResult> {
  // If SMS is disabled, just log and return success
  if (!smsEnabled || !twilioClient) {
    console.log(`[SMS DISABLED] Would send to ${to}: ${message}`);
    return { success: true, messageId: 'disabled' };
  }

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await twilioClient.messages.create({
        body: message,
        to: to,
        from: phoneNumber,
      });

      console.log(`[SMS SENT] To: ${to}, SID: ${result.sid}`);
      return {
        success: true,
        messageId: result.sid,
      };
    } catch (error: any) {
      lastError = error;
      console.error(`[SMS ERROR] Attempt ${attempt}/${retries}:`, error.message);
      
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  return {
    success: false,
    error: lastError?.message || 'Failed to send SMS',
  };
}

// Send token generated SMS
export async function sendTokenGeneratedSMS(
  phone: string,
  tokenNumber: string,
  position: number,
  waitMinutes: number
): Promise<SMSResult> {
  const message = SMS_TEMPLATES.TOKEN_GENERATED(tokenNumber, position, waitMinutes);
  return sendSMS(phone, message);
}

// Send your turn SMS
export async function sendYourTurnSMS(
  phone: string,
  tokenNumber: string,
  counterName: string
): Promise<SMSResult> {
  const message = SMS_TEMPLATES.YOUR_TURN(tokenNumber, counterName);
  return sendSMS(phone, message);
}

// Send reminder SMS
export async function sendReminderSMS(
  phone: string,
  tokenNumber: string,
  patientsAhead: number
): Promise<SMSResult> {
  const message = SMS_TEMPLATES.REMINDER(tokenNumber, patientsAhead);
  return sendSMS(phone, message);
}

// Send queue paused SMS
export async function sendQueuePausedSMS(
  phone: string,
  tokenNumber: string,
  resumeTime: string
): Promise<SMSResult> {
  const message = SMS_TEMPLATES.QUEUE_PAUSED(tokenNumber, resumeTime);
  return sendSMS(phone, message);
}

// Send queue resumed SMS
export async function sendQueueResumedSMS(
  phone: string,
  tokenNumber: string
): Promise<SMSResult> {
  const message = SMS_TEMPLATES.QUEUE_RESUMED(tokenNumber);
  return sendSMS(phone, message);
}

// Log SMS to database using Prisma
export async function logSMS(data: {
  tokenId?: string;
  phone: string;
  message: string;
  smsType: SmsType;
  status: SmsStatus;
  messageId?: string;
  errorMessage?: string;
}) {
  try {
    await prisma.smsLog.create({
      data: {
        tokenId: data.tokenId,
        phone: data.phone,
        message: data.message,
        smsType: data.smsType,
        status: data.status,
        messageId: data.messageId,
        errorMessage: data.errorMessage,
      },
    });
  } catch (err) {
    console.error('[SMS LOG ERROR]:', err);
  }
}
