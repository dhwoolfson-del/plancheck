import { NextRequest, NextResponse } from 'next/server';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gmigdbgagwfrjnbapygi.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || '';

async function getLatLngFromPostcode(postcode: string) {
  try {
    const cleanPostcode = postcode.replace(/\s+/g, '').toUpperCase();
    const res = await fetch(
      `https://api.postcodes.io/postcodes/${encodeURIComponent(cleanPostcode)}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.result) return null;
    const { latitude, longitude, admin_district } = data.result;
    return { lat: latitude, lng: longitude, borough: admin_district };
  } catch {
    return null;
  }
}

async function querySupabase(table: string, localAuthority: string) {
  try {
    const url = `${SUPABASE_URL}/rest/v1/${table}?select=*&local_authority=eq.${encodeURIComponent(localAuthority)}`;
    const res = await fetch(url, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

async function queryFloodZones(lat: number, lng: number) {
  // Flood zones have Point geometry — query all within a bounding box
  // The geometry.coordinates is [lng, lat]
  const delta = 0.05; // ~5km bounding box
  try {
    const url = `${SUPABASE_URL}/rest/v1/flood_zones?select=*&limit=50`;
    const res = await fetch(url, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
    });
    if (!res.ok) return [];
    const zones = await res.json();
    // Filter by distance
    return zones
      .map((z: any) => {
        let dist = null;
        if (z.geometry?.coordinates) {
          const [zLng, zLat] = z.geometry.coordinates;
          dist = haversine(lat, lng, zLat, zLng);
        }
        return { ...z, distance: dist };
      })
      .filter((z: any) => z.distance !== null && z.distance <= 5)
      .sort((a: any, b: any) => a.distance - b.distance)
      .slice(0, 5);
  } catch {
    return [];
  }
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function extractCentroidFromWKT(wkt: string): { lat: number; lng: number } | null {
  // Extract all coordinate pairs from WKT MULTIPOLYGON or POLYGON
  const coordRegex = /([-\d.]+)\s+([-\d.]+)/g;
  let match;
  let sumLng = 0, sumLat = 0, count = 0;
  while ((match = coordRegex.exec(wkt)) !== null) {
    sumLng += parseFloat(match[1]);
    sumLat += parseFloat(match[2]);
    count++;
  }
  if (count === 0) return null;
  return { lng: sumLng / count, lat: sumLat / count };
}

function pointInPolygonWKT(lat: number, lng: number, wkt: string): boolean {
  // Simple ray casting for the first polygon ring in WKT
  const ringMatch = wkt.match(/\(\(([-\d.,\s]+)\)\)/);
  if (!ringMatch) return false;
  const coords = ringMatch[1].split(',').map(pair => {
    const [x, y] = pair.trim().split(/\s+/).map(Number);
    return { lng: x, lat: y };
  });
  let inside = false;
  for (let i = 0, j = coords.length - 1; i < coords.length; j = i++) {
    const xi = coords[i].lng, yi = coords[i].lat;
    const xj = coords[j].lng, yj = coords[j].lat;
    const intersect = ((yi > lat) !== (yj > lat)) &&
      (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function processPolygonResults(items: any[], lat: number, lng: number, maxResults = 5) {
  return items
    .map((item: any) => {
      const wkt = item.geometry?.wkt || '';
      const isInside = wkt ? pointInPolygonWKT(lat, lng, wkt) : false;
      const centroid = wkt ? extractCentroidFromWKT(wkt) : null;
      const distance = centroid ? haversine(lat, lng, centroid.lat, centroid.lng) : null;
      return { ...item, isInside, distance, geometry: undefined };
    })
    .sort((a: any, b: any) => {
      if (a.isInside && !b.isInside) return -1;
      if (!a.isInside && b.isInside) return 1;
      return (a.distance || 999) - (b.distance || 999);
    })
    .slice(0, maxResults);
}

export async function POST(req: NextRequest) {
  try {
    const { postcode } = await req.json();
    if (!postcode || typeof postcode !== 'string') {
      return NextResponse.json({ error: 'Postcode required' }, { status: 400 });
    }

    const location = await getLatLngFromPostcode(postcode);
    if (!location) {
      return NextResponse.json({ error: 'Postcode not found' }, { status: 404 });
    }

    const { lat, lng, borough } = location;

    const [floodZones, conservationAreas, article4Directions, listedBuildings] =
      await Promise.all([
        queryFloodZones(lat, lng),
        querySupabase('conservation_areas', borough),
        querySupabase('article4_directions', borough),
        querySupabase('listed_buildings', borough),
      ]);

    const nearbyCA = processPolygonResults(conservationAreas, lat, lng);
    const nearbyA4 = processPolygonResults(article4Directions, lat, lng);
    const nearbyLB = processPolygonResults(listedBuildings, lat, lng, 10);

    const inConservationArea = nearbyCA.some((c: any) => c.isInside);
    const inArticle4 = nearbyA4.some((a: any) => a.isInside);
    const inFloodZone = floodZones.length > 0 && floodZones[0].distance <= 0.5;
    const nearbyListedBuilding = nearbyLB.length > 0 && (nearbyLB[0].isInside || (nearbyLB[0].distance && nearbyLB[0].distance <= 0.1));

    return NextResponse.json({
      postcode,
      borough,
      lat,
      lng,
      constraints: {
        floodZones: floodZones.map((z: any) => ({
          name: z.area_name || z.zone_type || 'Flood Zone',
          zoneType: z.zone_type,
          distance: z.distance ? Math.round(z.distance * 1000) : null,
          riskLevel: z.zone_type?.includes('3') ? 'High' : z.zone_type?.includes('2') ? 'Medium' : 'Low',
        })),
        conservationAreas: nearbyCA.map((ca: any) => ({
          name: ca.name,
          isInside: ca.isInside,
          distance: ca.distance ? Math.round(ca.distance * 1000) : null,
        })),
        article4Directions: nearbyA4.map((a4: any) => ({
          name: a4.name,
          description: a4.description,
          isInside: a4.isInside,
          distance: a4.distance ? Math.round(a4.distance * 1000) : null,
        })),
        listedBuildings: nearbyLB.map((lb: any) => ({
          name: lb.name,
          grade: lb.grade,
          isInside: lb.isInside,
          distance: lb.distance ? Math.round(lb.distance * 1000) : null,
        })),
      },
      detected: {
        inFloodZone,
        inConservationArea,
        article4Applies: inArticle4,
        nearbyListed: nearbyListedBuilding,
      },
    });
  } catch (error: any) {
    console.error('Constraints error:', error);
    return NextResponse.json(
      { error: 'Failed to check constraints', detail: error.message },
      { status: 500 }
    );
  }
}
