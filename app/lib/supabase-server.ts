// Server-side Supabase utilities for constraint summary counts
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gmigdbgagwfrjnbapygi.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || '';

async function querySupabaseCount(table: string, localAuthority: string): Promise<number> {
  try {
    const url = `${SUPABASE_URL}/rest/v1/${table}?local_authority=eq.${encodeURIComponent(localAuthority)}&select=id&limit=0`;
    const res = await fetch(url, {
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        Prefer: 'count=exact',
      },
    });
    if (!res.ok) return 0;
    const countHeader = res.headers.get('content-range');
    if (countHeader) {
      const match = countHeader.match(/\/(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    }
    return 0;
  } catch {
    return 0;
  }
}

export interface ConstraintSummary {
  conservationAreaCount: number;
  article4DirectionCount: number;
  listedBuildingCount: number;
  floodZoneCount: number;
}

export async function getConstraintSummaryForBorough(
  boroughName: string
): Promise<ConstraintSummary> {
  try {
    const [caCount, a4Count, lbCount, fzCount] = await Promise.all([
      querySupabaseCount('conservation_areas', boroughName),
      querySupabaseCount('article4_directions', boroughName),
      querySupabaseCount('listed_buildings', boroughName),
      querySupabaseCount('flood_zones', boroughName),
    ]);

    return {
      conservationAreaCount: caCount,
      article4DirectionCount: a4Count,
      listedBuildingCount: lbCount,
      floodZoneCount: fzCount,
    };
  } catch (error) {
    console.error(`Error fetching constraint summary for ${boroughName}:`, error);
    return {
      conservationAreaCount: 0,
      article4DirectionCount: 0,
      listedBuildingCount: 0,
      floodZoneCount: 0,
    };
  }
}
