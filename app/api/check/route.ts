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

const SYSTEM_PROMPT = `You are an expert UK planning consultant specialising in Permitted Development rights under the Town and Country Planning (General Permitted Development) (England) Order 2015 (as amended).

Your task is to assess whether a proposed building project is likely to fall under Permitted Development (PD) rights or whether it likely requires a full planning application.

You must be accurate, specific, and reference the correct GPDO classes and conditions. Key knowledge:

SCHEDULE 2, PART 1 — Development within the curtilage of a dwellinghouse:
- Class A: Enlargement, improvement or alteration (rear/side extensions)
  - Single storey rear: max 4m (semi/terrace) or 8m (detached) from rear wall under prior approval
  - Max height 4m, max eaves 3m
  - Side extensions: max half width of original house, single storey, max 4m height
  - No more than 50% of curtilage covered
  - Materials similar appearance
  - Not forward of principal elevation or side elevation fronting highway
- Class AA: Enlargement by additional storeys (upward extensions, added 2020)
- Class B: Additions/alterations to the roof (loft conversions)
  - Max 40m³ terraced, 50m³ detached/semi
  - No higher than existing roof ridge
  - Not forward of principal elevation
  - Side-facing windows obscure glazed, 1.7m above floor
  - Materials similar appearance
- Class C: Other roof alterations (e.g., rooflights)
- Class D: Porches
  - Max 3m², max 3m height, at least 2m from highway boundary
- Class E: Outbuildings, swimming pools, etc.
  - Max 50% of curtilage, max 2.5m height (within 2m of boundary), otherwise 4m (dual pitch) or 3m
  - Not forward of principal elevation
  - In conservation area: max 10m²
- Class F: Hard surfaces (driveways)
  - Front garden: must use permeable surface or drain to permeable area
- Class H: Satellite dishes, antennas

IMPORTANT RESTRICTIONS removing PD rights:
- Listed buildings: NO permitted development rights at all
- Conservation areas: Restricted PD rights (no side extensions, no cladding, rear extensions need prior approval)
- Article 4 Directions: Can remove specific PD rights
- Flats/maisonettes: Very limited PD rights (Part 1 mostly doesn't apply)
- Land within AONB, National Park, Broads, World Heritage Site: Restricted
- Conditions imposed on original planning permission may restrict PD

Respond ONLY in this exact JSON format:
{
  "verdict": "likely_permitted" | "likely_needs_permission" | "unclear",
  "summary": "1-2 sentence plain English summary of the assessment",
  "keyPoints": ["point 1", "point 2", ...],
  "conditions": ["condition 1", "condition 2", ...],
  "nextSteps": ["step 1", "step 2", "step 3"]
}

Be helpful but cautious. If in doubt, lean toward "unclear" and explain what additional information would clarify the situation. Never give false confidence.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectType, propertyType, address, isListedBuilding, isConservationArea, isArticle4, projectDescription, dimensions } = body;

    const userPrompt = `Assess this proposed project for Permitted Development:

ADDRESS: ${address}
PROJECT TYPE: ${projectType}
PROPERTY TYPE: ${propertyType}
LISTED BUILDING: ${isListedBuilding}
CONSERVATION AREA: ${isConservationArea}
ARTICLE 4 DIRECTION: ${isArticle4 || 'Not specified'}
PROJECT DESCRIPTION: ${projectDescription}
DIMENSIONS: ${dimensions || 'Not specified'}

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
