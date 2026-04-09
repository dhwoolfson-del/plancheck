// Mapping from URL slugs to borough names and representative postcodes
export const boroughs: Record<string, { name: string; postcode: string }> = {
  'barking-and-dagenham': { name: 'Barking and Dagenham', postcode: 'RM10 7LR' },
  barnet: { name: 'Barnet', postcode: 'EN4 9QB' },
  bexley: { name: 'Bexley', postcode: 'DA5 2EL' },
  brent: { name: 'Brent', postcode: 'NW2 1HT' },
  bromley: { name: 'Bromley', postcode: 'BR2 8NH' },
  camden: { name: 'Camden', postcode: 'WC1N 1EJ' },
  'city-of-london': { name: 'City of London', postcode: 'EC2R 8AH' },
  croydon: { name: 'Croydon', postcode: 'CR0 1NX' },
  ealing: { name: 'Ealing', postcode: 'W5 5AU' },
  enfield: { name: 'Enfield', postcode: 'EN1 3JE' },
  greenwich: { name: 'Greenwich', postcode: 'SE10 9EQ' },
  hackney: { name: 'Hackney', postcode: 'E8 1ER' },
  'hammersmith-and-fulham': { name: 'Hammersmith and Fulham', postcode: 'W6 9PH' },
  haringey: { name: 'Haringey', postcode: 'N15 4RS' },
  harrow: { name: 'Harrow', postcode: 'HA1 3BB' },
  havering: { name: 'Havering', postcode: 'RM1 1RS' },
  hillingdon: { name: 'Hillingdon', postcode: 'UB8 1XF' },
  hounslow: { name: 'Hounslow', postcode: 'TW4 5QP' },
  islington: { name: 'Islington', postcode: 'N1 1AP' },
  'kensington-and-chelsea': { name: 'Kensington and Chelsea', postcode: 'SW3 4PN' },
  'kingston-upon-thames': { name: 'Kingston upon Thames', postcode: 'KT1 1UR' },
  lambeth: { name: 'Lambeth', postcode: 'SE1 7AA' },
  lewisham: { name: 'Lewisham', postcode: 'SE13 6AF' },
  merton: { name: 'Merton', postcode: 'SM4 6DH' },
  newham: { name: 'Newham', postcode: 'E6 2QG' },
  redbridge: { name: 'Redbridge', postcode: 'IG1 1QB' },
  'richmond-upon-thames': { name: 'Richmond upon Thames', postcode: 'TW9 1TQ' },
  southwark: { name: 'Southwark', postcode: 'SE1 2AA' },
  sutton: { name: 'Sutton', postcode: 'SM1 1EA' },
  'tower-hamlets': { name: 'Tower Hamlets', postcode: 'E1 6AN' },
  'waltham-forest': { name: 'Waltham Forest', postcode: 'E17 4SA' },
  wandsworth: { name: 'Wandsworth', postcode: 'SW18 2UQ' },
  westminster: { name: 'Westminster', postcode: 'SW1A 2AA' },
};

// Project types with display names and GPDO class info
export const projectTypes: Record<
  string,
  { name: string; gpdoClass: string; description: string }
> = {
  'rear-extension': {
    name: 'Rear Extension',
    gpdoClass: 'Class A',
    description: 'Single-storey rear extension to your property',
  },
  'side-extension': {
    name: 'Side Extension',
    gpdoClass: 'Class A',
    description: 'Single-storey side extension to your property',
  },
  'loft-conversion': {
    name: 'Loft Conversion',
    gpdoClass: 'Class B',
    description: 'Converting your loft or attic space into usable living area',
  },
  outbuilding: {
    name: 'Outbuilding / Garden Room',
    gpdoClass: 'Class E',
    description: 'Building a detached structure like a garden room or studio',
  },
  porch: {
    name: 'Porch',
    gpdoClass: 'Class D',
    description: 'Adding a porch or entrance vestibule',
  },
  driveway: {
    name: 'Driveway / Hardstanding',
    gpdoClass: 'Class F',
    description: 'Installing a driveway or hard surface parking',
  },
  'fence-wall': {
    name: 'Fence, Wall or Gate',
    gpdoClass: 'Class A (Part 2)',
    description: 'Building or replacing a fence, wall, or boundary gate',
  },
  'solar-panels': {
    name: 'Solar Panels',
    gpdoClass: 'Class H',
    description: 'Installing rooftop or ground-mounted solar panels',
  },
  'change-of-use': {
    name: 'Change of Use',
    gpdoClass: 'Various Classes',
    description: 'Changing the primary use of your property',
  },
};

// GPDO rules for each project type
export const gpdoRules: Record<string, { limits: string[]; conditions: string[] }> = {
  'rear-extension': {
    limits: [
      'Single-storey only (max 4m height to eaves, 3m if semi/terrace)',
      'Max 4 metres deep from the rear wall of the original house (semi-detached or terrace)',
      'Max 8 metres deep for detached houses',
      'Max width equal to the original house width',
      'Must not reduce rear garden below 50% of original area',
    ],
    conditions: [
      'No balconies or full-length windows without screening',
      'Must use materials to match existing property',
      'No permanent fences during construction',
      'Must not obstruct windows or doors of neighbouring properties',
    ],
  },
  'side-extension': {
    limits: [
      'Single-storey only (max 4m height to eaves)',
      'Cannot be wider than half the width of the original house',
      'Maximum depth from side wall is limited by conservation area rules',
      'Must maintain a gap of at least 1 metre from side boundary',
    ],
    conditions: [
      'Materials must match the main house',
      'Roof pitch should match existing property',
      'No windows on flank walls facing neighbours',
    ],
  },
  'loft-conversion': {
    limits: [
      'Terraced houses: max 40 cubic metres',
      'Semi-detached & detached: max 50 cubic metres',
      'Roof height restrictions may apply',
      'Cannot increase floor area by more than 25% of existing',
    ],
    conditions: [
      'Must retain adequate headroom for escape route',
      'Roof lights must follow specific positioning rules',
      'Must not protrude above existing roof line by more than 150mm',
      'Party wall matters to be addressed',
    ],
  },
  outbuilding: {
    limits: [
      'Max 50% of garden area can be covered by buildings',
      'Must not be more than 4 metres high',
      'Eaves height max 3 metres',
      'Positioned at least 1 metre from side boundaries',
    ],
    conditions: [
      'No fences or walls over 2 metres high on boundaries',
      'Must be single-storey',
      'No windows on sides facing neighbours',
      'Not to be used as a dwelling',
    ],
  },
  porch: {
    limits: [
      'Max floor area of 3 square metres',
      'Max height of 3 metres',
      'Must be enclosed on at least three sides',
      'Must have a single external door',
    ],
    conditions: [
      'Cannot obstruct visibility at vehicular entrances',
      'Must not project more than 1 metre beyond front building line if on a busy road',
    ],
  },
  driveway: {
    limits: [
      'Must use permeable materials or be designed for drainage',
      'Cannot block water run-off to neighbours',
      'Standard driveway width and parking space standards apply',
    ],
    conditions: [
      'Cannot obstruct or prevent access to utilities',
      'Must not encroach on public highway',
      'Cannot be used for business purposes',
    ],
  },
  'fence-wall': {
    limits: [
      'Max 1 metre high on public highways and land used for public purposes',
      'Max 2 metres high on other land',
      'Gate/opening must not open directly onto highway',
    ],
    conditions: [
      'Must not damage or remove protected trees',
      'Boundary fence must not obstruct visibility splays at junctions',
    ],
  },
  'solar-panels': {
    limits: [
      'Roof-mounted panels must not protrude more than 200mm from roof surface',
      'Must not project above roof line significantly',
      'Ground-mounted systems treated as outbuildings',
    ],
    conditions: [
      'Must be installed safely and to Building Regulations standard',
      'Cannot obstruct important views from windows',
      'Must consider neighbour impact',
    ],
  },
  'change-of-use': {
    limits: [
      'Varies by the specific use classes involved',
      'Different rules for commercial to residential vs residential to commercial',
    ],
    conditions: [
      'May require planning permission depending on use classes',
      'May trigger additional conditions like parking or access requirements',
      'Consultation with planning authority advised',
    ],
  },
};

export function getBoroughDisplayName(slug: string): string {
  return boroughs[slug]?.name || slug;
}

export function getBoroughPostcode(slug: string): string | null {
  return boroughs[slug]?.postcode || null;
}

export function getProjectTypeDisplayName(slug: string): string {
  return projectTypes[slug]?.name || slug;
}

export function getProjectTypeInfo(slug: string) {
  return projectTypes[slug] || null;
}

export function getGpdoRules(slug: string) {
  return gpdoRules[slug] || null;
}

export function getAllBoroughSlugs(): string[] {
  return Object.keys(boroughs);
}

export function getAllProjectTypeSlugs(): string[] {
  return Object.keys(projectTypes);
}
