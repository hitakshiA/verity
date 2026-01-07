import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize OpenAI client lazily to avoid build-time errors
function getOpenAI() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// System prompt for PV data extraction
const EXTRACTION_SYSTEM_PROMPT = `You are a pharmacovigilance (PV) expert specializing in ICSR data extraction.
Your task is to extract structured adverse event data from patient/HCP conversations.

Extract the following data elements when mentioned:
1. Patient Information: initials, age, gender, weight
2. Adverse Event Details: verbatim description, onset date, duration, outcome
3. Seriousness Criteria (ICH E2A): death, life-threatening, hospitalization, disability, congenital anomaly, medically important
4. Drug Information: dose, frequency, route, start date, action taken
5. Concomitant Medications: name, dose, indication
6. Medical History: conditions, ongoing status
7. Reporter Assessment: causality opinion

Return a JSON object with extracted fields and confidence scores (0-100).
Only include fields that were explicitly mentioned. Use null for unmentioned fields.`;

// System prompt for MedDRA coding
const MEDDRA_SYSTEM_PROMPT = `You are a MedDRA coding expert. Given an adverse event verbatim term, provide the MedDRA coding hierarchy.

Return JSON with:
- verbatim: original term
- llt: Lowest Level Term
- pt: Preferred Term (most important)
- hlt: High Level Term
- hlgt: High Level Group Term
- soc: System Organ Class
- confidence: 0-100 score

Examples:
- "headache" → PT: Headache, SOC: Nervous system disorders
- "feeling sick" → PT: Nausea, SOC: Gastrointestinal disorders
- "rash on arms" → PT: Rash, SOC: Skin and subcutaneous tissue disorders
- "upper respiratory infections" → PT: Upper respiratory tract infection, SOC: Infections and infestations`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transcript, mode = 'extract' } = body;

    if (!transcript) {
      return NextResponse.json(
        { error: 'Transcript is required' },
        { status: 400 }
      );
    }

    const openai = getOpenAI();

    if (mode === 'meddra') {
      // MedDRA coding mode
      const response = await openai.chat.completions.create({
        model: 'gpt-4o', // Using gpt-4o as fallback since gpt-5.2 may not be available
        messages: [
          { role: 'system', content: MEDDRA_SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Code the following adverse event verbatim term to MedDRA:\n\n"${transcript}"`,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.1,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return NextResponse.json({ success: true, coding: result });
    } else {
      // Entity extraction mode
      const response = await openai.chat.completions.create({
        model: 'gpt-4o', // Using gpt-4o as fallback
        messages: [
          { role: 'system', content: EXTRACTION_SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Extract ICSR data from the following conversation transcript:\n\n${transcript}`,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return NextResponse.json({ success: true, extraction: result });
    }
  } catch (error) {
    console.error('Extraction error:', error);
    return NextResponse.json(
      { error: 'Failed to process extraction', details: String(error) },
      { status: 500 }
    );
  }
}

// GET endpoint for testing
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'SafeVoice Extraction API',
    endpoints: {
      POST: {
        description: 'Extract PV data from transcript or code to MedDRA',
        body: {
          transcript: 'string (required)',
          mode: "'extract' | 'meddra' (optional, default: 'extract')",
        },
      },
    },
  });
}
