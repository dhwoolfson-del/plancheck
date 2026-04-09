import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2025-02-24.acacia' as any });
}

async function callLLM(system: string, userMessage: string, maxTokens = 4096) {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'anthropic/claude-sonnet-4.6',
      max_tokens: maxTokens,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: userMessage },
      ],
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(JSON.stringify(data.error));
  return data.choices?.[0]?.message?.content || '';
}

const DETAILED_SYSTEM_PROMPT = `You are an expert UK planning consultant producing a detailed Permitted Development assessment report.

You have deep knowledge of:
- Town and Country Planning (General Permitted Development) (England) Order 2015 (as amended)
- All Schedule 2 Parts and Classes
- Prior approval procedures
- Conservation area, listed building, AONB, and Article 4 restrictions
- The Planning Portal guidance
- Common pitfalls and enforcement issues

Produce a comprehensive, professional report in this exact JSON format:

{
  "title": "Planning Permission Assessment Report",
  "date": "YYYY-MM-DD",
  "address": "The submitted address",
  "lat": 51.5074,
  "lng": -0.1278,
  "verdict": "likely_permitted" | "likely_needs_permission" | "unclear",
  "verdictSummary": "2-3 sentence executive summary",
  "legislationSection": "A flowing paragraph (2-4 sentences) explaining which GPDO provisions apply, referencing the specific Schedule, Part, and Class. Written as professional prose that reads naturally, not a list.",
  "permittedLimits": [
    {
      "parameter": "e.g. Maximum depth from rear wall",
      "limit": "e.g. 4 metres (semi-detached)",
      "yourProject": "e.g. 4 metres (at limit)",
      "status": "within_limits" | "exceeds" | "unknown"
    }
  ],
  "conditionsSection": "A flowing paragraph (2-4 sentences) explaining all relevant conditions. Written as connected professional prose that reads naturally, not as bullet points or numbered lists.",
  "priorApproval": {
    "required": true | false,
    "details": "A flowing paragraph explaining what prior approval involves if required"
  },
  "risksSection": "A flowing paragraph (2-4 sentences) discussing risks and grey areas in context. Write as connected prose, not bullet points.",
  "nextStepsSection": "A flowing paragraph (2-4 sentences) advising what the homeowner should do next, in order of priority. Write as connected prose with clear priorities, not as a numbered list.",
  "disclaimer": "Standard disclaimer text"
}

CRITICAL INSTRUCTION: Write each section (legislationSection, conditionsSection, risksSection, nextStepsSection) as flowing professional prose — as you would find in a consulting report. Never use bullet points or numbered lists in these sections. Each section should be 2-4 sentences minimum that read naturally as connected paragraphs. Be thorough, accurate, and reference specific GPDO provisions. This is a paid report — it must provide genuine value beyond the free assessment.`;

async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const encodedAddress = encodeURIComponent(address);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1`,
      { headers: { 'User-Agent': 'PlanCheck/1.0' } }
    );
    const data = await res.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
  } catch (error) {
    console.error('Geocoding error:', error);
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json();

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 402 });
    }

    const formData = JSON.parse(session.metadata?.formData || '{}');
    const { projectType, propertyType, address, isListedBuilding, isConservationArea, isArticle4, projectDescription, dimensions } = formData;

    // Geocode the address
    const coords = await geocodeAddress(address);

    const userPrompt = `Produce a detailed planning permission assessment report for this project:

ADDRESS: ${address}
PROJECT TYPE: ${projectType}
PROPERTY TYPE: ${propertyType}
LISTED BUILDING: ${isListedBuilding}
CONSERVATION AREA: ${isConservationArea}
ARTICLE 4 DIRECTION: ${isArticle4 || 'Not specified'}
PROJECT DESCRIPTION: ${projectDescription}
DIMENSIONS: ${dimensions || 'Not specified'}

Provide the full detailed report as JSON. Remember to write legislation, conditions, risks, and next steps sections as flowing professional prose, not lists.`;

    const text = await callLLM(DETAILED_SYSTEM_PROMPT, userPrompt);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
    }

    const report = JSON.parse(jsonMatch[0]);

    // Add address and coordinates to report
    report.address = address;
    if (coords) {
      report.lat = coords.lat;
      report.lng = coords.lng;
    }

    return NextResponse.json(report);
  } catch (error: any) {
    console.error('Report error:', error);
    return NextResponse.json({ error: 'Report generation failed', detail: error.message }, { status: 500 });
  }
}
