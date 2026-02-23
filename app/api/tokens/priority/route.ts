import { NextRequest, NextResponse } from 'next/server';
import { generateToken } from '@/lib/services/token-service';

/**
 * POST /api/tokens/priority
 * Generate a priority token manually from the staff panel
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Basic validation
    if (!body.patient_name || !body.patient_phone || !body.department_id) {
      return NextResponse.json({ error: 'Name, Phone, and Department ID are required' }, { status: 400 });
    }

    // Generate priority token
    const result = await generateToken({
      patient_name: body.patient_name,
      patient_phone: body.patient_phone,
      patient_age: body.patient_age ? parseInt(body.patient_age.toString()) : undefined,
      visit_reason: body.visit_reason || 'Priority access granted by staff',
      department_id: body.department_id,
      is_priority: true, // This is the key flag
    });

    if (result.error) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      token: {
        id: result.token?.id,
        token_number: result.token?.tokenNumber,
      }
    });
  } catch (error) {
    console.error('[PRIORITY TOKEN API ERROR]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
