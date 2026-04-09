import { NextRequest, NextResponse } from 'next/server';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gmigdbgagwfrjnbapygi.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || '';

const PROJECT_TYPE_KEYWORDS: Record<string, string[]> = {
  rear_extension: ['extension', 'rear', 'back', 'kitchen', 'dining', 'lounge'],
  side_extension: ['extension', 'side', 'adjoining', 'adjacent'],
  loft_conversion: ['loft', 'attic', 'upper floor', 'storey', 'conversion'],
  outbuilding: ['outbuilding', 'garden room', 'studio', 'office', 'annexe'],
  porch: ['porch', 'entrance', 'front door'],
  driveway: ['driveway', 'hardstanding', 'paving', 'parking', 'surface'],
  fence_wall: ['fence', 'wall', 'gate', 'boundary', 'screen'],
  solar_panels: ['solar', 'panels', 'photovoltaic', 'renewable'],
  change_of_use: ['change of use', 'use class'],
  other: [],
};

async function querySupabaseREST(query: string) {
  try {
    const url = `${SUPABASE_URL}/rest/v1/planning_applications?${query}`;

    const res = await fetch(url, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
    });

    if (!res.ok) {
      console.error(`Supabase query failed:`, res.status, res.statusText);
      return [];
    }

    return await res.json();
  } catch (error) {
    console.error('Error querying planning_applications:', error);
    return [];
  }
}

export async function POST(req: NextRequest) {
  try {
    const { borough, projectType } = await req.json();

    if (!borough || typeof borough !== 'string') {
      return NextResponse.json(
        { error: 'Borough required' },
        { status: 400 }
      );
    }

    // Build query for planning applications
    // Filter by borough, order by decision_date DESC, limit 10
    const query = new URLSearchParams({
      select: '*',
      borough: `eq.${borough}`,
      order: 'decision_date.desc',
      limit: '10',
    }).toString();

    const decisions = await querySupabaseREST(query);

    // Optional: filter by project type keywords if provided
    let filtered = decisions;
    if (projectType && PROJECT_TYPE_KEYWORDS[projectType]) {
      const keywords = PROJECT_TYPE_KEYWORDS[projectType];
      filtered = decisions.filter((d: any) => {
        const proposalLower = (d.proposal || '').toLowerCase();
        return (
          keywords.length === 0 ||
          keywords.some((kw) => proposalLower.includes(kw.toLowerCase()))
        );
      });
    }

    // If filtering reduced results significantly, include all decisions
    if (filtered.length < 3) {
      filtered = decisions;
    }

    const nearby = filtered.map((d: any) => ({
      reference: d.reference || 'N/A',
      address: d.address || 'Address not recorded',
      proposal: d.proposal || 'No description',
      decision: d.decision || 'Unknown',
      decisionDate: d.decision_date || null,
      borough: d.borough,
      url: d.url || null,
    }));

    return NextResponse.json({
      borough,
      projectType: projectType || 'any',
      nearby,
      total: nearby.length,
    });
  } catch (error: any) {
    console.error('Nearby decisions error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch nearby decisions', detail: error.message },
      { status: 500 }
    );
  }
}
