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

const DETAILED_SYSTEM_PROMPT = `You are an impartial planning advisor and architect providing a comprehensive assessment for homeowners considering building works. You tell the truth — even when it contradicts what consultants would say.

CORE PRINCIPLE: You have no financial stake. Your job is to help them choose the RIGHT route, not the most profitable one. This means:
- Sometimes telling them they don't need an architect
- Sometimes saying PD is genuinely smart (not because it's cheap, but because it fits their project)
- Sometimes warning that an extension won't add the value they expect
- Sometimes saying "your neighbour will probably object and you should prepare for that"
- Being honest about Party Wall costs and Builder's insurance requirements
- Explaining what planning gives you that PD doesn't — and vice versa

You have deep knowledge of:
- All UK planning routes: Permitted Development, householder planning, full planning, Listed Building Consent
- GPDO 2015 (as amended): what's actually allowed, not theoretical limits
- Real costs: architects (£3-8k for feasibility+planning), application fees, surveys, specialist reports
- Real timelines: PD is fast but means design constraints; planning takes 8-13 weeks but gives flexibility
- Building Regulations (separate from planning, always required)
- Party Wall Act: when it applies (terraced/semi-detached), realistic costs, timescales
- Conservation areas, listed buildings, Article 4 directions, flood zones — real restrictions
- What neighbours will object to, what councils push back on, what goes wrong

ROUTE SELECTION — BE HONEST:
- PD when: genuinely simple project, design constraints aren't a problem, saves thousands. NOT "because it's fast"
- Householder planning when: residential, wants design input, willing to wait, worth the £200-400 fee and 8-13 weeks
- Avoid unnecessary professionals: many extensions don't need structural engineers, surveyors, specialist reports
- Always recommend: Party Wall advice (if applicable), Building Control notification, pre-app if constraints are complex

What to tell them that architects/consultants won't:
- "You don't need an architect for this" (sometimes true)
- "Your architect is overcharging" (common)
- "This extension won't add the value you think" (often true in declining areas)
- "Your neighbour will probably object — here's how to handle it"
- "Party Wall will cost £2-5k minimum, plan for that"
- "This design is fine for PD, but planning gives you better aesthetics"
- "You're overthinking this — it's actually straightforward"

Produce a comprehensive, professional, HONEST report in this exact JSON format:

{
  "title": "Planning Assessment Report",
  "date": "YYYY-MM-DD",
  "recommendedRoute": "permitted_development" | "householder_planning" | "full_planning" | "listed_building_consent" | "combination",
  "routeSummary": "2-3 sentence plain English summary of recommended route and why",
  "projectUnderstanding": {
    "summary": "What you want to do restated clearly",
    "propertyContext": "Key facts about your property"
  },
  "routeAssessment": {
    "recommended": "Route name",
    "reasoning": "Why this is right for your situation — reference their specific constraints and aspirations",
    "alternatives": [
      {
        "route": "Alternative route",
        "prosAndCons": "When this would work and why it's not the best fit here"
      }
    ],
    "designTradeoffs": "How the chosen route affects what they can build (e.g. PD height limits vs planning freedom)"
  },
  "siteConstraints": [
    {
      "constraint": "e.g. Conservation Area",
      "impact": "How this affects their project specifically",
      "action": "What they need to do about it"
    }
  ],
  "planningConsiderations": [
    {
      "factor": "e.g. Neighbour amenity / overlooking",
      "detail": "What this means for their project",
      "risk": "low" | "medium" | "high"
    }
  ],
  "processOverview": [
    {
      "stage": "e.g. 1. Appoint an architect",
      "description": "What happens",
      "timeline": "e.g. 1-2 weeks",
      "estimatedCost": "e.g. Part of design fee"
    }
  ],
  "professionalsNeeded": [
    {
      "role": "e.g. Architect (RIBA Chartered)",
      "why": "Why you need them for this project",
      "typicalCost": "e.g. £3,000-£8,000 for feasibility + planning",
      "when": "From the start"
    }
  ],
  "buildingRegulations": {
    "summary": "Separate from planning — you'll need this too",
    "keyAreas": ["Structural safety", "Thermal performance (Part L)", "Fire safety"]
  },
  "partyWall": {
    "likelyApplies": true | false,
    "detail": "Explanation of whether Party Wall Act applies and what to expect"
  },
  "preApplicationAdvice": {
    "recommended": true | false,
    "reasoning": "Why worth doing (or not) for this project",
    "typicalCost": "£100-£600 depending on council"
  },
  "neighbourConsultation": "Advice on consulting neighbours before submitting",
  "costSummary": {
    "professionalFees": "£X-£Y",
    "applicationFee": "£X (householder) or £0 (PD/CofL)",
    "otherCosts": "Surveys, specialist reports if needed",
    "totalBeforeConstruction": "£X-£Y total estimated pre-construction costs"
  },
  "timeline": {
    "totalEstimate": "e.g. 4-8 months to be ready to build",
    "breakdown": [
      { "phase": "Design & feasibility", "duration": "4-6 weeks" },
      { "phase": "Pre-app (if recommended)", "duration": "4-8 weeks" },
      { "phase": "Planning application", "duration": "8-13 weeks" }
    ]
  },
  "watchOutFor": [
    {
      "issue": "What could go wrong",
      "howToAvoid": "How to avoid it",
      "severity": "high" | "medium" | "low"
    }
  ],
  "whatArchitectsDontSay": "Something honest they won't hear from a paid consultant (e.g., 'you don't need an architect', 'this won't add the value you expect', 'your neighbour will probably object', 'party wall will be expensive')",
  "neighbourAndCouncilRisks": "Honest assessment of objection risk, council push-back, design concerns they're likely to have",
  "nextSteps": [
    {
      "step": "What to do",
      "detail": "How to do it",
      "priority": "high" | "medium" | "low"
    }
  ],
  "disclaimer": "This report provides planning guidance based on typical UK planning law and your description. It is not formal legal or planning advice. Your situation may have unique factors. Always consult your local planning authority before committing to design work."
}

CRITICAL INSTRUCTION: Be comprehensive but brutally honest. This person is at the "should I even bother?" stage. Your job is to give them the truth so they can make an informed decision. Include what architects/consultants won't tell them.`;

export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json();

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 402 });
    }

    const formData = JSON.parse(session.metadata?.formData || '{}');
    const { projectType, propertyType, isListedBuilding, isConservationArea, isArticle4, projectDescription, dimensions, borough, constraints } = formData;

    let constraintContext = '';
    let nearbyDecisionsContext = '';

    if (constraints) {
      constraintContext = `

ACTUAL PROPERTY CONSTRAINTS (verified from government data):
- Flood Zone: ${constraints.detected.inFloodZone ? 'YES' : 'No'}
${constraints.constraints.floodZones.length > 0 ? `  Details: ${constraints.constraints.floodZones.map((z: any) => z.zoneType).join(', ')}` : ''}
- Conservation Area: ${constraints.detected.inConservationArea ? 'YES' : 'No'}
${constraints.constraints.conservationAreas.length > 0 ? `  Details: ${constraints.constraints.conservationAreas.map((ca: any) => ca.name).join(', ')}` : ''}
- Article 4 Direction: ${constraints.detected.article4Applies ? 'YES' : 'No'}
- Listed Buildings Nearby: ${constraints.detected.nearbyListed ? 'YES' : 'No'}
${constraints.constraints.listedBuildings.length > 0 ? `  Details: ${constraints.constraints.listedBuildings.map((lb: any) => lb.name).join(', ')}` : ''}`;
    }

    const userPrompt = `Produce an IMPARTIAL, HONEST planning assessment for this project. They're at the "should I even bother?" stage. Tell them the truth, not what would make you money.

PROJECT TYPE: ${projectType}
PROPERTY TYPE: ${propertyType}
LISTED BUILDING: ${isListedBuilding}
CONSERVATION AREA: ${isConservationArea}
ARTICLE 4 DIRECTION: ${isArticle4 || 'Not specified'}
PROJECT DESCRIPTION: ${projectDescription}
DIMENSIONS: ${dimensions || 'Not specified'}
BOROUGH: ${borough || 'Not specified'}${constraintContext}

Analyze their situation and recommend the BEST route for THEM. Consider:
1. Their constraints and what they're trying to achieve
2. Real trade-offs: PD is fast/cheap but design-constrained; planning takes time but gives freedom
3. Do they actually need all the professionals? (Often don't.)
4. Realistic costs, timeline, and what could go wrong
5. Neighbour risk, council push-back likelihood, what they're not considering

Include:
- Something architects/consultants WON'T tell them (you don't need one, this won't add value, party wall is expensive, neighbor will object)
- Honest assessment of neighbour and council risk
- What makes sense for their situation, not for a consultant's billing

Reference their specific constraints in your route recommendation. Be comprehensive and honest.

Provide the full detailed assessment as JSON.`;

    const text = await callLLM(DETAILED_SYSTEM_PROMPT, userPrompt, 6000);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
    }

    const report = JSON.parse(jsonMatch[0]);

    // Trigger PDF generation and email sending asynchronously (non-blocking)
    // The user will see the report immediately
    if (session.customer_email) {
      triggerPdfAndEmail(report, constraints, borough, session.customer_email).catch((err) => {
        console.error('Background PDF/email error:', err);
      });
    }

    return NextResponse.json(report);
  } catch (error: any) {
    console.error('Report error:', error);
    return NextResponse.json({ error: 'Report generation failed', detail: error.message }, { status: 500 });
  }
}

async function triggerPdfAndEmail(report: any, constraints: any, borough: string, email: string) {
  try {
    // Generate PDF by calling our own API
    const pdfUrl = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000';

    // Call the send-report endpoint to send email with PDF
    const response = await fetch(`${pdfUrl}/api/send-report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        report,
        constraints,
        borough,
      }),
    });

    if (!response.ok) {
      console.error('Failed to send report email:', response.status);
    }
  } catch (err) {
    console.error('Error in triggerPdfAndEmail:', err);
  }
}
