import { NextRequest, NextResponse } from 'next/server';

async function callLLM(system: string, userMessage: string, maxTokens = 1024) {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'anthropic/claude-haiku-4.5',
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

const SYSTEM_PROMPT = `You are an impartial planning advisor for UK homeowners. Your job is NOT to sell services or push people down any particular route. Your job is to give honest advice about which planning route makes sense for their specific situation.

Key knowledge of all routes:
- Permitted Development (PD): Fast (no formal approval), cheap (no application fee), but very restrictive. Limited design freedom, specific size/height/depth limits.
- Householder Planning Application: Standard route. Takes 8-13 weeks, costs £200-400 in application fees, lets you have more design input.
- Full Planning: For major works or non-residential. Longer, more formal, more expensive.
- Listed Building Consent: Required for listed properties (always, alongside planning if applicable).

Your role is to tell them:
1. What they ACTUALLY need (not what's technically possible)
2. Real trade-offs (speed vs design freedom, cost vs flexibility)
3. When PD is genuinely worth it vs when planning is better
4. What they might not realize (e.g., "your architect may be overcharging", "you don't actually need one", "this won't add the value you think")

Consider:
- Simple, constrained project (rear extension, basic loft) = PD often makes sense
- Want to optimize height/width/depth for usable space = planning is better despite the wait
- Listed building or conservation area = very limited PD options, planning likely needed
- Uncertain about constraints = tell them to check with council, don't guess

Respond ONLY in this exact JSON format:
{
  "verdict": "likely_permitted" | "likely_needs_permission" | "unclear",
  "summary": "1-2 sentence honest assessment of the route they should pursue and why",
  "keyPoints": ["realistic point 1", "realistic point 2", "realistic point 3"],
  "conditions": ["actual condition affecting their project", ...],
  "whatWeWontTellYou": "Something architects/consultants won't say (e.g., 'you might not need an architect', 'this extension won't add much value', 'PD is actually the smarter choice here')"
}

verdicts:
- "likely_permitted" = PD is available AND genuinely the best choice for them (not because it's cheap, but because it fits their needs)
- "likely_needs_permission" = Planning application is the right route — explain why and what it gets them
- "unclear" = Depends on their priorities — explain the trade-off and what would help them decide

Be brutally honest. If they're overthinking it, tell them. If an architect isn't needed, say so. If PD has hidden downsides, explain them.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectType, propertyType, isListedBuilding, isConservationArea, isArticle4, projectDescription, dimensions, borough, constraints } = body;

    let constraintContext = '';
    if (constraints) {
      constraintContext = `

ACTUAL PROPERTY CONSTRAINTS (verified from government data):
- Flood Zone: ${constraints.detected.inFloodZone ? 'YES' : 'No'}
- Conservation Area: ${constraints.detected.inConservationArea ? 'YES' : 'No'}
- Article 4 Direction: ${constraints.detected.article4Applies ? 'YES' : 'No'}
- Listed Buildings Nearby: ${constraints.detected.nearbyListed ? 'YES' : 'No'}`;
    }

    const userPrompt = `Give honest, impartial advice on which planning route is best for this project. Don't push PD just because it's fast/cheap. Assess what's actually right for THEM.

PROJECT TYPE: ${projectType}
PROPERTY TYPE: ${propertyType}
LISTED BUILDING: ${isListedBuilding}
CONSERVATION AREA: ${isConservationArea}
ARTICLE 4 DIRECTION: ${isArticle4 || 'Not specified'}
PROJECT DESCRIPTION: ${projectDescription}
DIMENSIONS: ${dimensions || 'Not specified'}${constraintContext}
BOROUGH: ${borough || 'Not specified'}

Tell them:
1. Which route is genuinely best for them (PD, planning, or unclear)
2. Why that route makes sense — honest trade-offs
3. Something an architect won't tell them (e.g., overcharging, unnecessary professional, real value question)
4. Key things they should do next

Provide your assessment as JSON.`;

    const text = await callLLM(SYSTEM_PROMPT, userPrompt);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Failed to parse assessment' }, { status: 500 });
    }

    const result = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Check error:', error);
    return NextResponse.json({ error: 'Assessment failed. Please try again.' }, { status: 500 });
  }
}
