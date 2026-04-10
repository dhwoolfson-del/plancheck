# PlanCheck Accuracy Audit Report
**Date:** 10 April 2026  
**Auditor:** Claude Code (RIBA architect guidance)  
**Status:** Comprehensive verification against GPDO 2015 (as amended) and UK planning law

---

## Executive Summary

PlanCheck's system prompts are **conceptually sound but factually incomplete**. Both the free check and paid report lack specific numerical measurements from GPDO 2015 Schedule 2, instead relying on the LLM's training knowledge to generate advice. This creates high risk of inaccuracy.

**Critical Findings:**
- System prompts mention GPDO but don't provide measurements (depth limits, height limits, width rules, area restrictions)
- Multiple project types lack blog coverage (side extensions, driveways, fences, solar panels, change of use)
- Major errors in conservation area guidance: PlanCheck suggests "visibility from road" determines PD rights, when actually conservation areas typically remove PD rights entirely via Article 4 directions
- Two-storey rear extensions: missing critical 7m rear boundary distance requirement
- Outbuildings: correct 50% rule and 2.5m eaves, but lacks clarity on height variation by boundary proximity
- Loft conversions: doesn't distinguish Class B (dormers) from Class C (roof lights) clearly

**Risk Assessment:** HIGH. A homeowner following PlanCheck's advice could submit for planning permission when they're actually in PD, or attempt PD when permission is required. The paid report (£79) especially should be more accurate given the cost to customer.

**For Daniel (architect):** PlanCheck is useful as a routing tool (which permitting path to consider) but should NOT be cited as authority on GPDO compliance. Always verify with local planning authority before design work.

---

## Detailed Findings by Project Type

### 1. Rear Extension (GPDO Schedule 2, Part 1, Class A)

#### Correct Rules (Verified via GOV.UK Technical Guidance)

**Single-Storey Rear Extension:**
- **Detached:** 4m depth maximum (standard PD); can extend to 8m via "larger homes" prior approval route
- **Semi-detached/Terraced:** 3m depth maximum (standard PD); can extend to 6m via prior approval
- **Eaves height:** Must not exceed height of original eaves
- **Ridge height:** 4m maximum
- **Eaves within 2m of boundary:** 3m maximum
- **Garden coverage:** Extension + all other buildings must not exceed 50% of curtilage
- **Materials:** Must match existing in appearance and texture
- **Roof pitch:** Must match existing (or be flat if original flat)

**Two-Storey Rear Extension:**
- **All property types:** 3m maximum depth (fixed, not variable)
- **Minimum rear boundary distance:** 7m from rear edge of extension to rear boundary (MANDATORY)
- **Minimum side boundary distance:** 2m from each side wall
- **Eaves height within 2m boundary:** 3m maximum

**Prior Approval vs Standard PD:**
- Depths beyond 4m/3m require "prior notification" — council has 21 days to assess neighbour impact
- If council objects, full planning application required (not automatic approval)

#### Conservation Area & Article 4

**The Error:** PlanCheck blog states: "If the extension is on the back of the property and not visible from any public road, it's usually still permitted development."

**The Reality:** In conservation areas, Schedule 2 Part 1 rights for rear extensions are typically **removed by default or through Article 4 directions**. Visibility from the road is irrelevant. Whether rear-only extensions are allowed depends entirely on whether Article 4 has been imposed — which varies by local authority.

**Correct Guidance:** "In a conservation area, rear extension PD rights are often removed. Visibility does not determine this. Check your council's Article 4 direction immediately; do not assume PD applies."

#### What PlanCheck's Blogs Get Right ✓
- States 4m/3m depth correctly
- States height must not exceed original eaves
- States materials must match
- States 50% garden rule
- States Party Wall Act applies to semi/terraced

#### What PlanCheck Gets Wrong ❌
- **CRITICAL ERROR:** Conservation area guidance says visibility is determining factor (wrong — Article 4 is)
- **MISSING:** 7m rear boundary requirement for two-storey extensions
- **MISSING:** Prior approval route for larger extensions (6m/8m)
- **MISSING:** Eaves height limits (3m within 2m boundary; 4m ridge max)
- **MISSING:** Side boundary 2m minimum
- **MISSING:** Reference to GPDO Schedule 2, Part 1, Class A in system prompts

#### What System Prompts Should Include
```
REAR EXTENSION - PERMITTED DEVELOPMENT (GPDO Schedule 2, Part 1, Class A):

SINGLE-STOREY:
- Detached: 4m max depth (or 8m with prior approval)
- Semi/Terraced: 3m max depth (or 6m with prior approval)
- Eaves height: not exceeding original + max 3m within 2m of boundary
- Ridge: 4m maximum
- Materials: must match existing
- 50% garden coverage limit (all buildings combined)

TWO-STOREY:
- ALL property types: 3m max depth + 7m min rear boundary distance + 2m min side boundary
- Eaves within 2m boundary: max 3m

CONSERVATION AREA:
- Rear extension PD rights often REMOVED entirely via Article 4
- Visibility from road is NOT the determining factor
- Action: Check council's Article 4 direction; assume planning needed until confirmed

AFTER FIRST PD EXTENSION:
- Subsequent extensions must go to planning permission (one-use rule)
```

---

### 2. Side Extension (GPDO Schedule 2, Part 1, Class B)

#### Correct Rules (GOV.UK Technical Guidance)

**Single-Storey Only:**
- **Width:** Must not exceed ½ the width of original dwellinghouse (measured at principal elevation)
- **Height:** 4m maximum overall; 3m eaves maximum if within 2m of boundary
- **Eaves within 2m of boundary:** 3m maximum
- **Not extending forward:** Must not project forward of principal elevation (front of house)
- **Materials:** Must match existing in appearance

**Two-Storey Side Extensions:** NOT permitted development (always need planning permission)

#### Conservation Area Impact

**CRITICAL:** Side extension permitted development rights are typically **removed entirely in conservation areas**. This is a blanket restriction, not based on visibility or other factors.

#### Blog Coverage

**Status:** NOT COVERED. PlanCheck blogs do not include guidance on side extensions despite being a common project type.

#### What Should Be Included ✓
```
SIDE EXTENSION - PERMITTED DEVELOPMENT (Schedule 2, Part 1, Class B):

SINGLE-STOREY ONLY:
- Width: max ½ of original house width
- Height: 4m max, or 3m eaves within 2m of boundary
- Must not extend forward of principal (front) elevation
- Materials: must match existing

TWO-STOREY: NOT PERMITTED DEVELOPMENT

CONSERVATION AREA:
- Side extension PD rights typically REMOVED entirely
- Almost all conservation areas prohibit side extensions as PD
- Planning permission required

ACTION: Always assume planning permission needed for side extensions unless council confirms PD applies.
```

#### What PlanCheck Gets Wrong ❌
- **CRITICAL:** No blog post or guidance on side extensions despite being common
- **Missing:** "Half width" rule — the most important constraint
- **Missing:** Explanation that side extensions removed in conservation areas
- **Missing:** Clarification that two-storey is never PD
- **Missing:** From system prompts entirely

---

### 3. Loft Conversion (GPDO Schedule 2, Part 1, Class B & C)

#### Correct Rules (GOV.UK Technical Guidance)

**Class B - Roof Enlargements (Dormers, Hip-to-Gable):**
- **Ridge height:** CANNOT exceed highest point of original roof
- **Eaves height:** CANNOT exceed original eaves height
- **Setback:** Must be set back 20cm from original eaves (measured along roof plane)
- **Principal elevation:** If dormer on front of house = NOT permitted development (needs planning)
- **Side/rear elevation:** Permitted development UNLESS in conservation area or listed building
- **Single storey only:** Cannot increase number of storeys

**Class C - Other Roof Alterations (Skylights, Velux, Re-roofing):**
- **Roof lights/skylights:** Normally permitted development
- **Projection:** Must not project more than 150mm above roof plane
- **Height:** Must not exceed highest point of original roof
- **Side-facing windows:** Must be obscure-glazed with opening > 1.7m above floor
- **Conservation area:** Generally permitted UNLESS Article 4 direction applies

#### Conservation Area & Listed Building Impact

- **Dormers (Class B):** NOT permitted development in conservation areas (regardless of elevation)
- **Roof lights (Class C):** Generally permitted UNLESS Article 4 direction removes this right
- **Listed buildings:** ANY loft work requires Listed Building Consent + Planning Permission

#### Blog Coverage

PlanCheck blog ("Do I Need Planning Permission for a Loft Conversion?"):
- ✓ Correctly identifies loft conversions often don't need planning
- ✓ Correctly mentions Building Regulations requirement
- ✓ Correctly describes Party Wall Act
- ❌ Conflates "visible from road" with conservation area determination
- ❌ Doesn't clearly distinguish Class B (dormers) from Class C (roof lights)

#### What Should Be Included ✓
```
LOFT CONVERSION - PERMITTED DEVELOPMENT:

CLASS B - DORMERS / HIP-TO-GABLE:
- Ridge height: CANNOT exceed original roof peak
- Eaves height: CANNOT exceed original eaves
- Setback: 20cm minimum from original eaves (along roof plane)
- Front elevation: NEVER permitted development
- Side/rear elevation: Permitted development EXCEPT in conservation areas or on listed buildings
- Conservation area: Dormers NOT permitted on any elevation

CLASS C - ROOF LIGHTS / SKYLIGHTS:
- Normally permitted development
- Max projection: 150mm above roof plane
- Max height: original roof ridge
- Side-facing: must be obscure-glazed
- Conservation area: Check Article 4 direction (may be removed)

KEY POINT:
- Raising the roof height = planning permission needed
- Adding dormer on front = planning permission needed
- Adding roof light on rear = usually permitted development
```

#### What PlanCheck Gets Wrong ❌
- **MISSING:** Clear distinction between Class B (dormers - often need permission) vs Class C (roof lights - usually permitted)
- **MISSING:** Cannot increase ridge height at all (common misconception)
- **MISSING:** 20cm setback rule for Class B
- **MISSING:** 150mm projection limit for Class C
- **MISSING:** Front elevation rule (dormers never PD on front)
- **ERROR:** Conservation area guidance conflates visibility with classification when visibility is irrelevant for dormers
- **MISSING:** Roof light side-facing glazing requirement

---

### 4. Outbuilding / Garden Room (GPDO Schedule 2, Part 1, Class E)

#### Correct Rules (GOV.UK Technical Guidance)

**Height Limits (CRITICAL - varies by boundary distance):**
- **Within 2m of boundary:** 2.5m eaves AND 2.5m overall maximum
- **More than 2m from boundary:** 2.5m eaves (all cases) AND 4m ridge max (pitched) / 2.5m (flat)
- **Boundary rule applies to ANY boundary** (including front if forward-facing)

**Size Constraints:**
- **Total coverage:** All buildings/structures cannot exceed 50% of total curtilage area (garden)
- **Single storey only**
- **Not in front of principal elevation** (back/side gardens only)

**Use & Design:**
- **Domestic use only:** Office, studio, storage, gym, hobby room
- **NOT if includes:** Kitchen, bedroom, bathroom, sleeping area (triggers separate dwelling rules)
- **Materials:** "Reasonably in keeping" with house appearance

**Building Regulations:**
- Required for most outbuildings > certain size
- Applies even if PD applies

#### Blog Coverage

PlanCheck blog ("Do I Need Planning Permission for an Outbuilding or Garden Room?"):
- ✓ States 50% garden rule correctly
- ✓ States 2.5m eaves correctly
- ❌ Says "3.5m ridge for pitched roof" — should be 4m (ERROR)
- ❌ Doesn't clarify 2m boundary height restriction
- ❌ Vague about separate dwelling determination

#### What Should Be Included ✓
```
OUTBUILDING / GARDEN ROOM (Schedule 2, Part 1, Class E):

HEIGHT - CRITICAL:
- Eaves: 2.5m maximum (everywhere)
- Within 2m of ANY boundary: 2.5m maximum (overall)
- Beyond 2m: 4m max (pitched roof) / 2.5m (flat roof)

SIZE:
- Total garden coverage: max 50% (includes ALL buildings/sheds)
- Single storey only

LOCATION:
- Not in front of principal elevation (back/side gardens)

USE:
- Domestic only: office, studio, storage, gym
- NOT if includes kitchen, bedroom, bathroom (separate dwelling = planning needed)
- NOT for commercial use

BUILDING REGULATIONS: Usually required
```

#### What PlanCheck Gets Wrong ❌
- **ERROR:** States "3.5m ridge" when correct is 4m
- **MISSING:** 2m boundary rule (within 2m = 2.5m height limit)
- **MISSING:** Eaves 2.5m is absolute limit everywhere
- **UNCLEAR:** When outbuilding becomes "separate dwelling" (kitchen/bed/bath rule)
- **UNCLEAR:** Building Regulations requirement often overlooked in free advice

---

### 5. Porch (GPDO Schedule 2, Part 1, Class D)

#### Correct Rules (GOV.UK Technical Guidance)

**Size (VERY RESTRICTIVE):**
- **Footprint:** 3m² maximum (roughly 1.5m deep × 2m wide — tiny)
- **Height:** 3m maximum

**Location:**
- **On principal elevation only** (front of house)
- **Setback:** Must be set back 2m from EVERY boundary (side, front)
- Not in front gardens of semi/terraced if forward-facing

**Materials:**
- Should match house character

#### Blog Coverage

**Status:** Not specifically covered. Generic "permitted development" blogs mention porches but lack specifics.

#### What Should Be Included ✓
```
PORCH - PERMITTED DEVELOPMENT (Schedule 2, Part 1, Class D):

SIZE:
- Maximum footprint: 3m² (very restrictive — roughly 1.5m × 2m)
- Height: 3m maximum

LOCATION:
- Principal elevation only (front)
- Setback: 2m minimum from ALL boundaries

MATERIALS:
- Should match house character

RESTRICTIONS:
- Listed buildings: needs Listed Building Consent
- Conservation areas: usually needs planning (check Article 4)
```

#### What PlanCheck Gets Wrong ❌
- **MISSING:** Not covered in blog posts
- **MISSING:** 3m² limit explanation (very restrictive)
- **MISSING:** 2m setback from boundaries
- **MISSING:** From system prompts

---

### 6. Driveway / Hardstanding (GPDO Schedule 2, Part 1, Class F)

#### Correct Rules (GOV.UK Guidance + Permeable Surfacing Order 2016)

**The Critical Rule - Depends on Surface Type & Location:**

**Forward of House (front garden) > 5m²:**
- **Permeable surface** (gravel, porous block paving, porous asphalt): NO restriction, NO permission needed
- **Impermeable surface** (tarmac, concrete, non-porous): NEEDS PLANNING PERMISSION if > 5m²
- **Small impermeable** (< 5m²): Permitted development

**Anywhere else (side/rear) or ≤ 5m² forward:**
- No material restrictions

**Drainage Requirement:**
- If forward > 5m², water must drain to permeable area (lawn, border) or surface must be permeable
- Cannot run directly to highway

#### Blog Coverage

**Status:** Not covered in PlanCheck blog posts.

#### What Should Be Included ✓
```
DRIVEWAY / HARDSTANDING (Schedule 2, Part 1, Class F):

FORWARD OF HOUSE (FRONT GARDEN):
- Permeable surface (gravel, porous blocks): any size, no permission
- Impermeable surface (tarmac, concrete):
  - ≤ 5m²: permitted development
  - > 5m²: PLANNING PERMISSION REQUIRED
- Drainage: must drain to lawn/permeable area, not highway

SIDE/REAR GARDEN:
- Any size, any material, permitted development (if not exceeding 50% coverage)

BUILDING REGULATIONS:
- Usually required; check with local authority
```

#### What PlanCheck Gets Wrong ❌
- **CRITICAL MISSING:** No guidance on driveways despite being common homeowner project
- **MISSING:** 5m² impermeable limit explanation
- **MISSING:** Permeable = unlimited concept
- **MISSING:** Drainage requirement
- **MISSING:** From system prompts

---

### 7. Fence / Wall / Gate (GPDO Schedule 2, Part 2, Class A)

#### Correct Rules (GOV.UK Technical Guidance)

**Height Limits - Location Dependent:**
- **Adjacent to highway (public road with vehicular traffic):** 1m maximum above ground level
- **All other boundaries:** 2m maximum above ground level
- **Trellis/lattice counts** toward total height measurement

**Measurement:**
- From ground level to top of structure (including any finials, decorative tops, trellis)

**Conservation Areas & Listed Buildings:**
- Conservative area: Usually need planning permission (PD rights often removed)
- Listed buildings: Always need planning permission

#### Blog Coverage

**Status:** Not covered in PlanCheck blog posts.

#### What Should Be Included ✓
```
FENCE / WALL / GATE (Schedule 2, Part 2, Class A):

ADJACENT TO HIGHWAY (public road):
- Height limit: 1m maximum above ground level

NOT ADJACENT TO HIGHWAY:
- Height limit: 2m maximum above ground level

MEASUREMENT:
- Trellis/lattice counts toward height
- Measured from ground level to top

CONSERVATION AREAS:
- Usually need planning permission (PD removed)
- Check Article 4 direction

LISTED BUILDINGS:
- Always need planning permission
```

#### What PlanCheck Gets Wrong ❌
- **CRITICAL MISSING:** Not covered despite common DIY project
- **MISSING:** 1m vs 2m highway rule explanation
- **MISSING:** Trellis measurement guidance
- **MISSING:** From system prompts

---

### 8. Solar Panels (GPDO Schedule 2, Part 14, Class A)

#### Correct Rules (2024-2025 Updated Rules)

**Roof-Mounted (Recently Liberalised):**
- **Pitched roofs:** Must not protrude above existing roof peak; 200mm maximum projection from roof plane
- **Flat roofs:** Can extend UP TO 600mm (0.6m) above roof surface (updated rule, Nov 2023)
- **Height measurement:** From highest point of existing roof (excluding chimneys)
- **Building Regulations:** ALWAYS required (separate from planning)

**Ground-Mounted:**
- Generally NOT permitted development (usually needs planning permission)
- Exceptions rare; check with local authority

**Listed Buildings & Conservation Areas:**
- Often need planning permission or heritage approval
- Check with local authority

#### Blog Coverage

**Status:** Not covered in PlanCheck blog posts.

#### What Should Be Included ✓
```
SOLAR PANELS (Schedule 2, Part 14):

ROOF-MOUNTED:
- Pitched roof: cannot protrude above roof peak (200mm max from plane)
- Flat roof: can protrude up to 600mm above roof line (2023 rule)
- Building Regulations: ALWAYS required

GROUND-MOUNTED:
- Usually needs planning permission (not routinely PD)

LISTED BUILDINGS & CONSERVATION AREAS:
- Check with local authority
- May need heritage consent

KEY POINT:
- Planning permission rarely needed (usually PD if on roof)
- Building Regulations approval is mandatory
```

#### What PlanCheck Gets Wrong ❌
- **CRITICAL MISSING:** Not covered despite growing market
- **MISSING:** Pitched vs flat roof distinction
- **MISSING:** 600mm allowance on flat roofs
- **MISSING:** Building Regulations requirement emphasis
- **MISSING:** Ground-mount planning requirement

---

### 9. Change of Use (GPDO Part 3, Classes M/MA and Part 4, Class E)

#### Correct Rules (Complex - Varies by Use Class)

**General Principle:**
Most changes of use are NOT permitted development. Exceptions exist but are limited.

**Class M/MA (Limited Permitted Changes):**
- Only betting offices → launderette/salon
- Takeaway → other uses in Class A
- Only if building has been in that use since 20 March 2013
- 150m² floor area maximum
- Prior approval required (21 days — council can object)
- If objected, full planning application needed

**NOT Permitted Development:**
- Residential → Commercial (almost always needs planning)
- Residential → HMO/multiple occupation (needs planning)
- Commercial → Residential (usually needs planning in England; more permitted in some areas)

**Building Regulations:**
- Often required alongside planning (or in lieu of planning for PD change of use)

#### Blog Coverage

**Status:** Not covered in PlanCheck blog posts (critical omission).

#### What Should Be Included ✓
```
CHANGE OF USE - COMPLEX TOPIC:

GENERAL RULE:
- Most changes of use REQUIRE PLANNING PERMISSION
- Very few permitted development exceptions exist
- Each situation depends on specific use classes

PERMITTED DEVELOPMENT (LIMITED):
- Only between certain use classes (Class M/MA specifically)
- Requires prior approval (21 days for council response)
- Council can object/request full application
- Must have been in that use on 20 March 2013

NOT PERMITTED DEVELOPMENT:
- Residential to commercial/business (needs planning)
- Residential to HMO (needs planning)
- Most other transitions (need planning)

REQUIRED ACTION:
- Assume planning permission needed for change of use
- Contact planning department immediately
- This is not a DIY decision
```

#### What PlanCheck Gets Wrong ❌
- **CRITICAL:** Not covered in blogs despite being listed as one of 10 project types
- **MISSING:** Guidance on when planning needed vs not
- **MISSING:** Use class definitions
- **MISSING:** Prior approval vs planning distinction
- **MISSING:** HMO restrictions
- **MISSING:** From system prompts entirely

---

---

## Cross-Cutting Issues (Affect ALL Project Types)

### Conservation Areas & Article 4 Directions

**The Error:** PlanCheck's blogs suggest visibility determines permitted development applicability in conservation areas. This is fundamentally wrong.

**The Reality:** Conservation areas typically have **blanket restrictions on PD rights** via Article 4 directions. Whether something is visible from the road is irrelevant — the conservation area status is the controlling factor.

**Specific removals in most conservation areas:**
- Rear extensions: PD usually removed
- Side extensions: PD always removed
- Roof extensions/dormers: PD always removed
- Cladding: PD always removed
- Outbuildings (visible): PD usually removed
- Porches: PD sometimes removed (depends on Article 4)
- Fences: PD sometimes removed (depends on Article 4)

**Correct guidance:** "In a conservation area, assume planning permission is needed until you've checked your specific Article 4 direction with the council. Visibility does not determine this."

### Listed Buildings

**Rule:** NO permitted development rights apply. ALL work requires Listed Building Consent (LBC) + Planning Permission (if applicable). Working without LBC is a criminal offence.

**What PlanCheck gets right:** Mentions this in blogs. ✓

**What could improve:** More emphasis on "NO PD rights whatsoever" and "criminal offence" language.

### Party Wall Act 1996

**Triggers:**
- Work within 3m of neighbour's building/structure (if deeper than their foundations)
- Excavation within 3-6m using 45-degree rule
- Building work on party wall itself

**Not triggered by:**
- Simple garden outbuildings (if no foundation excavation near boundary)
- Porches (if on your side of boundary)

**Process:**
- Serve notice 2 months before work starts
- Neighbour has right to appoint surveyor
- Cost: typically £2,000-5,000 for surveyor fees

**What PlanCheck mentions:** Briefly in some blogs. ✓

**What's missing:** Specific trigger distances (3m), cost estimates, timeline (2 months).

### Daylight & Sunlight (45-Degree Rule & 25-Degree Rule)

**45-Degree Rule:**
- Draw line from centre of neighbour's ground-floor window to far corner of extension
- If line exceeds 45°, daylight impact risk (BRE guidance)
- Councils use this; not statutory but widely applied

**25-Degree Rule:**
- Applies to gardens/patios for sunlight assessment
- Similar geometry test

**21-Metre Back-to-Back Rule:**
- Common guideline: 21m separation between rear windows minimizes overlooking risk
- Varies by council and specific circumstances
- No statutory requirement but widely used

**What PlanCheck mentions:** Vague reference to "neighbour amenity" in paid report. ✓

**What's missing:** Specific geometry rules, 21m principle, council variation.

### Building Regulations

**Critical Point:** Permitted development does NOT mean Building Regulations approval. Both are usually required.

**PE applies:** Structural adequacy, fire safety, insulation, ventilation, accessibility, electrical safety

**Application:** Required for extensions, outbuildings > certain size, loft conversions, most alterations

**Timeline:** Usually 4-6 weeks for approval

**What PlanCheck mentions:** Mentioned in blogs. ✓

**What's missing:** Emphasis that it's mandatory separate from planning; cost estimates (£300-800 typical); timeline clarity.

### Overlooking & Privacy Distances

**Rule of Thumb:**
- 21m back-to-back between windows (rear-to-rear): commonly accepted as no/low overlooking risk
- Varies: councils use 15m, 21m, or 25m depending on policy
- Side-to-side distances: typically 3-5m minimum from boundary
- No statutory distance; based on reasonable expectation of privacy

**What PlanCheck mentions:** Not specific. ✓

**What's missing:** 21m principle, side distances, council variation acknowledgement.

---

## System Prompt Errors & Omissions

### Free Check Route (`/api/check/route.ts`)

**Problems:**
1. SYSTEM_PROMPT contains zero numerical measurements from GPDO
2. Mentions "specific size/height/depth limits" in vague terms but provides none
3. No reference to GPDO Schedule 2 or specific Classes
4. Relies entirely on LLM's training knowledge (often incorrect)

**Example of current language:**
> "Limited design freedom, specific size/height/depth limits."

**Should say (specific example):**
> "Permitted Development limits vary by project type. Rear extensions: 3-4m depth depending on property type, eaves height matching original house. Outbuildings: 50% garden coverage, 2.5m eaves maximum. Loft conversions: ridge height cannot exceed original roof. Details depend on your specific project."

### Paid Report Route (`/api/report/route.ts`)

**Problems:**
1. Claims "deep knowledge of GPDO 2015 (as amended)" but doesn't provide measurements
2. Says "what's actually allowed, not theoretical limits" but provides no limits
3. System prompt should contain comprehensive GPDO table but doesn't
4. LLM generates advice based on training knowledge without factual grounding

**Should contain (comprehensive table example):**
```
GPDO 2015 PERMITTED DEVELOPMENT MEASUREMENTS:

PROJECT TYPE | DEPTH/WIDTH | HEIGHT | OTHER LIMITS
Rear ext     | 3-4m        | 4m, or 3m w/in 2m boundary | 50% garden
Side ext     | max ½ width | 4m, or 3m w/in 2m boundary | single storey only
Outbuilding  | varies      | 2.5m eaves; 4m ridge or 2.5m flat | 50% garden; within 2m = 2.5m
Porch        | 3m² area    | 3m max | 2m setback from boundaries
Loft conv    | ridge height cannot increase | original eaves max | 20cm setback (Class B)
Driveway     | >5m² forward = permeable | N/A | impermeable needs planning
Fence        | varies      | 1m (highway) / 2m (other) | trellis counts
Solar        | flat 600mm | pitched ≤ ridge | Building Regs always
```

---

## Recommendations for Fix

### Priority 1: Embed GPDO Measurements in System Prompts (CRITICAL)

Add comprehensive table or detailed checklist to both SYSTEM_PROMPT and DETAILED_SYSTEM_PROMPT containing:
- All 10 project types with numerical limits
- Height variations by boundary distance
- Coverage/area limits
- Material requirements
- Conservation area / listed building exceptions

**Impact:** LLM will base advice on facts, not training knowledge.

### Priority 2: Correct Conservation Area Logic

**Current (WRONG):**
"If the extension is on the back of the property and not visible from any public road, it's usually still permitted development."

**Replace with (CORRECT):**
"In a conservation area, permitted development rights are often removed by Article 4 direction. Visibility from the road does not determine this. Check your council's Article 4 direction immediately; assume planning permission is needed until confirmed otherwise."

**Impact:** Prevents homeowners from assuming PD when conservation area restrictions apply.

### Priority 3: Add Missing Project Type Coverage

**Add blog posts for:**
- Side Extensions (currently missing entirely)
- Driveways/Hardstanding (currently missing)
- Fences/Walls/Gates (currently missing)
- Solar Panels (currently missing)
- Change of Use (currently missing — listed as project type but not covered)

**Impact:** Closes major guidance gaps for common homeowner projects.

### Priority 4: Clarify Cross-Cutting Issues

Add sections to system prompts covering:
- **Party Wall Act:** 3m trigger, 2-month notice requirement, £2-5k cost estimate
- **Building Regulations:** Mandatory separate approval, £300-800 typical cost, 4-6 week timeline
- **Daylight/Sunlight:** 45-degree rule explanation, 21m back-to-back principle
- **Listed Buildings:** "NO PD rights. ALL work requires Listed Building Consent."

**Impact:** More complete guidance; fewer surprises for homeowners.

### Priority 5: Add Verification Checkpoints

After initial routing decision, prompt user to confirm:
- "Have you contacted your local planning authority to verify PD status?"
- "Is your property in a conservation area with an Article 4 direction?"
- "Is your property listed?"

**Impact:** Encourages users to seek official confirmation before investing in design.

### Priority 6: Test Against Real Scenarios

Create test cases to validate accuracy:
- **Test 1:** Rear extension in conservation area (should say planning permission likely needed)
- **Test 2:** Two-storey extension with 6m rear boundary (should fail 7m requirement)
- **Test 3:** Side extension in conservation area (should say never PD)
- **Test 4:** Garden room 36m² in 70m² garden (should fail 50% rule: 36/70 = 51%)

**Impact:** Catches errors before deployment.

---

## Summary of Inaccuracies

| Project Type | Key Error | Impact |
|---|---|---|
| Rear ext | Missing 7m rear boundary rule for 2-storey | Homeowner may not provide enough space; extension doesn't qualify for PD |
| Rear ext | Conservation area visibility logic | Homeowner assumes PD allowed when it's not |
| Side ext | Not covered at all | No guidance available |
| Loft conv | Doesn't distinguish Class B vs C | Homeowner may assume dormer is PD when it's not |
| Outbuilding | Says 3.5m ridge (wrong: 4m) | Homeowner builds non-compliant structure |
| Outbuilding | Missing 2m boundary rule | Homeowner doesn't restrict height to 2.5m near boundary |
| Porch | Not covered | No guidance available |
| Driveway | Not covered | No guidance on permeable vs impermeable; drainage rules missing |
| Fence | Not covered | No guidance on 1m vs 2m highway rule |
| Solar | Not covered | No guidance; outdated rules (600mm flat roof allowance post-2023) |
| Change of Use | Listed as project type but not covered | Homeowner has no guidance despite requesting it |

---

## Conclusion

PlanCheck provides **helpful conceptual guidance** on planning routes (PD vs permission) but **lacks numerical accuracy** on GPDO compliance. The system prompts tell the LLM to "be honest" and "provide specific measurements" but don't give it the actual measurements to reference.

**For a £79 paid report**, customers expect:
- Specific depth/height/width limits for their project type
- Clear rules on conservation areas and listed buildings
- Cost and timeline estimates for their chosen route
- Verification against actual GPDO Schedule 2 requirements

**Current state:** Advice is sometimes correct, sometimes vague, occasionally wrong. LLM is generating responses from training knowledge, not factual GPDO reference.

**To fix:** Inject comprehensive GPDO measurements into system prompts (one-time effort, immediate impact) and add missing project type coverage (blog posts). This transforms PlanCheck from "helpful starting point" to "reliable quick reference."

---

## Sources & References

- GOV.UK: [Permitted Development Rights for Householders - Technical Guidance](https://www.gov.uk/government/publications/permitted-development-rights-for-householders-technical-guidance/permitted-development-rights-for-householders-technical-guidance)
- [Town and Country Planning (General Permitted Development) Order 2015](https://www.legislation.gov.uk/uksi/2015/596/schedule/2)
- Planning Portal: [Permitted Development Guide](https://www.planningportal.co.uk/permission/responsibilities/planning-permission/permitted-development-rights/)
- Planning Geek: [GPDO House Extensions & Outbuildings](https://www.planninggeek.co.uk/gpdo/house/)
- BRE: [Site Layout Planning for Daylight and Sunlight - Guide to Good Practice](https://www.breguidance.org/)
- Party Wall etc. Act 1996
- UK Heritage List: [Listed Buildings Search](https://historicengland.org.uk/)


