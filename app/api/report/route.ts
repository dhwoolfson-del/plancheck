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
  "verdict": "likely_permitted" | "likely_needs_permission" | "unclear",
  "verdictSummary": "2-3 sentence executive summary",
  "applicableGPDO": {
    "schedule": "Schedule number",
    "part": "Part number and title",
    "class": "Class letter and title",
    "description": "What this class permits"
  },
  "permittedLimits": [
    {
      "parameter": "e.g. Maximum depth from rear wall",
      "limit": "e.g. 4 metres (semi-detached)",
      "yourProject": "e.g. 4 metres (at limit)",
      "status": "within_limits" | "exceeds" | "unknown"
    }
  ],
  "conditions": [
    {
      "condition": "Description of condition",
      "detail": "Specific GPDO reference and what it means in practice",
      "applies": true
    }
  ],
  "restrictions": [
    "Any restrictions that apply due to property designation or type"
  ],
  "priorApproval": {
    "required": true | false,
    "details": "What prior approval involves if required"
  },
  "risks": [
    "Potential risks or grey areas to be aware of"
  ],
  "nextSteps": [
    {
      "step": "What to do",
      "detail": "How to do it",
      "priority": "high" | "medium" | "low"
    }
  ],
  "disclaimer": "Standard disclaimer text"
}

Be thorough, accurate, and reference specific GPDO provisions. This is a paid report — it must provide genuine value beyond the free assessment.`;

export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json();

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 402 });
    }

    const formData = JSON.parse(session.metadata?.formData || '{}');
    const { projectType, propertyType, isListedBuilding, isConservationArea, isArticle4, projectDescription, dimensions } = formData;

    const userPrompt = `Produce a detailed planning permission assessment report for this project:

PROJECT TYPE: ${projectType}
PROPERTY TYPE: ${propertyType}
LISTED BUILDING: ${isListedBuilding}
CONSERVATION AREA: ${isConservationArea}
ARTICLE 4 DIRECTION: ${isArticle4 || 'Not specified'}
PROJECT DESCRIPTION: ${projectDescription}
DIMENSIONS: ${dimensions || 'Not specified'}

Provide the full detailed report as JSON.`;

    const text = await callLLM(DETAILED_SYSTEM_PROMPT, userPrompt);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
    }

    const report = JSON.parse(jsonMatch[0]);
    return NextResponse.json(report);
  } catch (error: any) {
    console.error('Report error:', error);
    return NextResponse.json({ error: 'Report generation failed', detail: error.message }, { status: 500 });
  }
}
