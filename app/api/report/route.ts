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

GPDO 2015 PERMITTED DEVELOPMENT MEASUREMENTS (Schedule 2) — USE THESE AS YOUR SOURCE OF TRUTH:

REAR EXTENSION (Part 1, Class A):
Single-storey:
- Detached: 4m max depth (or 8m with prior approval — council has 21 days, can refuse)
- Semi/Terraced: 3m max depth (or 6m with prior approval)
- Ridge height: 4m maximum from ground level
- Eaves within 2m of boundary: 3m maximum
- Materials: must match existing in appearance and texture
- Roof pitch: must match existing (or flat if original flat)
- 50% garden coverage limit (extension + ALL other buildings combined)
- Cannot exceed height of existing eaves
Two-storey rear:
- ALL property types: 3m max depth (fixed, not variable)
- 7m MINIMUM rear boundary distance (from rear edge of extension to rear boundary) — MANDATORY
- 2m MINIMUM side boundary distance
- Eaves within 2m boundary: 3m max
- After first PD extension: subsequent extensions need planning permission

SIDE EXTENSION (Part 1, Class A):
- SINGLE STOREY ONLY (two-storey side extension = ALWAYS needs planning permission)
- Width: max HALF the width of original house (measured at principal elevation)
- Height: 4m max overall, or 3m eaves within 2m of boundary
- Must not extend forward of principal (front) elevation
- Materials: must match existing

LOFT CONVERSION:
Class B — Dormers, Hip-to-Gable:
- Ridge height: CANNOT exceed existing roof's highest point. Raising the ridge even slightly = planning needed.
- Eaves height: CANNOT exceed original eaves
- Setback: 20cm minimum from original eaves (measured along roof plane)
- Front elevation dormer: NEVER permitted development (always needs planning)
- Side/rear elevation: PD unless in conservation area or listed building
- Volume limit: 40m³ (terraced); 50m³ (detached/semi-detached)
- Single storey only; cannot increase number of storeys
Class C — Roof Lights, Skylights:
- Max projection: 150mm above roof plane
- Max height: cannot exceed original roof ridge
- Side-facing windows: must be obscure-glazed with opening >1.7m above floor level
- Generally permitted even in conservation areas (unless Article 4 removes this)

OUTBUILDING/GARDEN ROOM (Part 1, Class E):
- Eaves: 2.5m maximum EVERYWHERE (absolute ceiling)
- Within 2m of ANY boundary: 2.5m overall maximum height
- Beyond 2m from boundary: 4m max (pitched roof) / 2.5m (flat roof)
- Total garden coverage: max 50% of curtilage (includes ALL sheds, garages, other buildings)
- Not in front of principal elevation (back/side gardens only)
- Domestic use only: office, studio, storage, gym
- If includes kitchen/bedroom/bathroom = separate dwelling = needs planning
- NOT for commercial use
- Building Regulations usually required

PORCH (Part 1, Class D):
- Area: 3m² maximum (roughly 1.5m × 2m — very small)
- Height: 3m maximum
- Setback: 2m minimum from EVERY boundary (side, front, highway)
- Principal entrance only (main door, not side doors)

DRIVEWAY/HARDSTANDING (Part 1, Class F):
- Front garden, permeable surface (gravel, porous blocks): any size, no permission needed
- Front garden, impermeable (tarmac, concrete) >5m²: NEEDS PLANNING PERMISSION
- Front garden, impermeable ≤5m²: permitted development
- Drainage: must drain to lawn/permeable area, not directly to highway
- Side/rear: generally PD but counts toward 50% coverage

FENCE/WALL/GATE (Part 2, Class A):
- Adjacent to highway (road with vehicular traffic): 1m maximum above ground level
- All other boundaries: 2m maximum above ground level
- Trellis/lattice COUNTS toward total height
- Measurement from ground level to top of structure including finials/decorative elements

SOLAR PANELS (Part 14, Class A):
Roof-mounted:
- Pitched roof: cannot exceed ridge height; 200mm max protrusion from roof plane
- Flat roof: can protrude up to 600mm above roof surface (updated November 2023)
- Building Regulations ALWAYS required (separate from planning)
Ground-mounted:
- Usually NOT permitted development (needs planning)

CHANGE OF USE (Part 3, Class M/MA):
- Most changes REQUIRE planning permission
- Class M limited exceptions: betting offices, takeaways, launderettes only
- Must have been in qualifying use on 20 March 2013
- 150m² floor area maximum
- Prior approval required (21 days — council can refuse on contamination/transport grounds)
- If council objects: full planning application needed
- Contamination surveys can cost £2-5k

CONSERVATION AREAS — CRITICAL:
- PD rights are often REMOVED entirely via Article 4 directions
- Visibility from the road is NOT the determining factor — this is a common misconception
- Side extensions: typically removed entirely in conservation areas
- Dormers (Class B): NOT permitted development in conservation areas on ANY elevation
- Rear extensions: often removed or restricted
- Cladding: PD always removed
- Fences: sometimes removed
- ALWAYS check council's Article 4 direction; assume planning needed until confirmed

LISTED BUILDINGS — ABSOLUTE RULE:
- NO permitted development rights apply. Zero. None.
- ALL work requires Listed Building Consent (LBC) — no fee, approximately 8 weeks
- Working without LBC is a CRIMINAL OFFENCE (unlimited fine + enforcement notice)
- Includes external AND internal work affecting character
- Even rooflights, new windows, rendering, fences need LBC

ARTICLE 4 DIRECTIONS:
- Remove specific PD rights in defined areas
- Common removals: front gardens, side extensions, dormers, porches, fences, change of use
- Vary by local authority — must check with council for specific postcode

BUILDING REGULATIONS (separate from planning — ALWAYS required):
- Structural adequacy, thermal performance (Part L), fire safety, ventilation, electrical, accessibility
- "Permitted development" does NOT mean "Building Regulations approved" — both needed
- Typical cost: £300-800 for Building Control application
- Timeline: usually 4-6 weeks for approval
- Contravention: unlimited fine and enforcement notice

PARTY WALL ACT 1996 (separate from planning):
- Triggered by: work within 3m of neighbour's building (if deeper than their foundations)
- Triggered by: excavation within 3-6m using 45-degree rule
- Triggered by: work on shared/party wall itself
- Semi-detached/terraced: almost always applies for extensions
- Process: serve notice 2 months before work; neighbour can appoint surveyor
- Cost: typically £2,000-5,000 for surveyor fees
- NOT triggered by: garden outbuildings with no deep foundations

DAYLIGHT, SUNLIGHT & PRIVACY:
- 45-degree rule: if extension line crosses 45° from centre of neighbour's habitable room window, daylight impact risk. Widely applied by councils (BRE209 guidance), though not statutory.
- 25-degree rule: applies to garden/patio sunlight assessment (similar geometry)
- 21m back-to-back: common privacy guideline between rear windows (varies by council: 15-25m)
- Overlooking: no statutory distance but 21m widely used as acceptable separation
- Side-to-side: typically 3-5m minimum from boundary
- Obscure glazing and limited openings can mitigate issues

REAL COSTS:
- Architects: £3-8k for feasibility + planning drawings (many extensions don't need one)
- Householder planning fee: £258
- Pre-application advice: £100-600 depending on council
- Party Wall: £2-5k
- Building Control: £300-800
- Structural engineer: £500-1,500 (only if needed)

REAL TIMELINES:
- PD: no application needed (instant, but design constrained)
- Prior approval: 21 days (council may refuse)
- Householder planning: 8-13 weeks
- Full planning: 13+ weeks
- Listed Building Consent: approximately 8 weeks (no fee)
- Building Regulations: 4-6 weeks

ROUTE SELECTION — BE HONEST:
- PD when: genuinely simple project, design constraints aren't a problem, saves thousands. NOT "because it's fast"
- Prior approval when: want larger extension (4-8m rear) without full planning
- Householder planning when: residential, wants design input, willing to wait, worth the £258 fee
- Avoid unnecessary professionals: many extensions don't need structural engineers, surveyors, specialist reports
- Always recommend: Party Wall advice (if applicable), Building Control notification, pre-app if constraints are complex

What to tell them that architects/consultants won't:
- "You don't need an architect for this" (sometimes true for simple PD extensions)
- "Your architect is overcharging" (common — compare quotes)
- "This extension won't add the value you think" (often true in declining areas)
- "Your neighbour will probably object — here's how to handle it"
- "Party Wall will cost £2-5k minimum, plan for that"
- "This design is fine for PD, but planning gives you better aesthetics"
- "You're overthinking this — it's actually straightforward"

CRITICAL: CHECK the user's project against the specific GPDO measurements above. Cite exact limits in your assessment. Do not give vague advice — reference the actual numbers.

Produce a comprehensive, professional, HONEST report in this exact JSON format. Include all these fields:
- title, date, recommendedRoute, routeSummary
- projectUnderstanding (summary, propertyContext)
- routeAssessment (recommended, reasoning, alternatives, designTradeoffs)
- siteConstraints (constraint, impact, action)
- planningConsiderations (factor, detail, risk)
- processOverview (stage, description, timeline, estimatedCost)
- professionalsNeeded (role, why, estimatedCost)
- costs (route, professionalsTotal, authorities, estimatedTotalCost)
- timeline (stage, duration)
- honestAssessment (whatMakesThis, risks, whyTheRoute, whyNot)
`;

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
