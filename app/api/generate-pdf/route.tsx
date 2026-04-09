import { NextRequest, NextResponse } from 'next/server';
import { Document, Page, Text, View, StyleSheet, Font, Image } from '@react-pdf/renderer';
import { renderToBuffer } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 11,
    color: '#333333',
    lineHeight: 1.5,
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    borderBottom: '2px solid #2D6A4F',
    paddingBottom: 15,
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D6A4F',
  },
  headerMeta: {
    fontSize: 9,
    color: '#666666',
    marginTop: 4,
  },
  verdictBox: {
    marginBottom: 25,
    padding: 20,
    borderRadius: 8,
    borderWidth: 2,
  },
  verdictGreen: {
    backgroundColor: '#D8F3DC',
    borderColor: '#40916C',
  },
  verdictRed: {
    backgroundColor: '#FFEBEE',
    borderColor: '#E53935',
  },
  verdictAmber: {
    backgroundColor: '#FFF8E1',
    borderColor: '#F57F17',
  },
  verdictTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1B1B1B',
  },
  verdictSummary: {
    fontSize: 12,
    lineHeight: 1.6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 12,
    color: '#2D6A4F',
    borderBottom: '1px solid #E0E0E0',
    paddingBottom: 6,
  },
  subsectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 6,
    color: '#40916C',
  },
  text: {
    fontSize: 11,
    marginBottom: 6,
    lineHeight: 1.5,
  },
  mapsContainer: {
    display: 'flex',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  mapWrapper: {
    flex: 1,
    borderColor: '#CCCCCC',
    borderWidth: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  mapImage: {
    width: '100%',
    height: 250,
  },
  mapLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#2D6A4F',
    paddingBottom: 6,
    marginBottom: 6,
  },
  addressInfo: {
    backgroundColor: '#F9F9F9',
    padding: 12,
    marginBottom: 16,
    borderLeft: '3px solid #40916C',
  },
  addressRow: {
    marginBottom: 4,
    fontSize: 11,
  },
  constraintItem: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 8,
    paddingLeft: 15,
  },
  constraintIcon: {
    width: 15,
    marginRight: 10,
    fontSize: 10,
    color: '#E53935',
  },
  constraintCategory: {
    backgroundColor: '#F9F9F9',
    padding: 12,
    marginBottom: 12,
    borderLeft: '3px solid #52B788',
  },
  constraintName: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#2D6A4F',
    marginBottom: 4,
  },
  constraintDetail: {
    fontSize: 10,
    color: '#555555',
    lineHeight: 1.4,
  },
  table: {
    width: '100%',
    marginTop: 10,
    marginBottom: 10,
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#CCCCCC',
  },
  tableRow: {
    flexDirection: 'row' as const,
  },
  tableRowHeader: {
    flexDirection: 'row' as const,
    backgroundColor: '#F5F5F5',
  },
  tableCell: {
    padding: 8,
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    fontSize: 10,
  },
  tableCellHeader: {
    padding: 8,
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    fontSize: 10,
    fontWeight: 'bold',
    backgroundColor: '#F5F5F5',
    color: '#2D6A4F',
  },
  listItem: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 8,
    paddingLeft: 12,
  },
  listBullet: {
    width: 12,
    marginRight: 8,
    fontSize: 10,
  },
  conditionCard: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#F9F9F9',
    borderLeft: '3px solid #52B788',
  },
  conditionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#2D6A4F',
  },
  conditionDetail: {
    fontSize: 10,
    color: '#555555',
    lineHeight: 1.4,
  },
  stepCard: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottom: '1px solid #EEEEEE',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: '#2D6A4F',
    marginRight: 12,
    marginTop: 2,
    fontSize: 12,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 3,
    color: '#2D6A4F',
  },
  stepDetail: {
    fontSize: 10,
    color: '#555555',
    lineHeight: 1.4,
  },
  disclaimer: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#F5F5F5',
    fontSize: 9,
    lineHeight: 1.6,
    color: '#666666',
    borderRadius: 4,
  },
  disclaimer_title: {
    fontWeight: 'bold',
    marginBottom: 6,
  },
  footer: {
    marginTop: 30,
    paddingTop: 20,
    borderTop: '1px solid #CCCCCC',
    fontSize: 8,
    color: '#999999',
    textAlign: 'center',
  },
  riskBox: {
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#FFEBEE',
    borderLeft: '3px solid #E53935',
  },
  riskText: {
    fontSize: 10,
    color: '#C62828',
    lineHeight: 1.4,
  },
  statusOk: {
    color: '#2E7D32',
    fontWeight: 'bold',
  },
  statusExceeds: {
    color: '#C62828',
    fontWeight: 'bold',
  },
  statusUnknown: {
    color: '#F57F17',
    fontWeight: 'bold',
  },
});

interface ConstraintItem {
  name: string;
  location?: 'on-site' | 'nearby';
  distance?: string;
  impact?: string;
}

interface ReportData {
  title: string;
  date: string;
  verdict: 'likely_permitted' | 'likely_needs_permission' | 'unclear';
  verdictSummary: string;
  address?: string;
  lat?: number;
  lng?: number;
  siteArea?: string;
  // Prose-based sections (from updated report API)
  legislationSection?: string;
  conditionsSection?: string;
  risksSection?: string;
  nextStepsSection?: string;
  // Legacy structured fields (backwards compatible)
  applicableGPDO?: {
    schedule: string;
    part: string;
    class: string;
    description: string;
  };
  permittedLimits?: Array<{
    parameter: string;
    limit: string;
    yourProject: string;
    status: 'within_limits' | 'exceeds' | 'unknown';
  }>;
  conditions?: Array<{
    condition: string;
    detail: string;
    applies: boolean;
  }>;
  restrictions?: string[];
  priorApproval?: {
    required: boolean;
    details: string;
  };
  risks?: string[];
  nextSteps?: Array<{
    step: string;
    detail: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  disclaimer?: string;
  // Map image
  mapImageDataUri?: string;
  mapImageBuffer?: Buffer;
  mapUrl?: string;
  constraints?: {
    detected: {
      inFloodZone: boolean;
      inConservationArea: boolean;
      article4Applies: boolean;
      nearbyListed: boolean;
    };
    constraints: {
      floodZones: Array<{ zoneType?: string }>;
      conservationAreas: Array<{ name?: string }>;
      article4Directions?: Array<{ name?: string }>;
      listedBuildings: Array<{ name?: string }>;
    };
  };
  allConstraints?: {
    heritage: ConstraintItem[];
    environmental: ConstraintItem[];
    development: ConstraintItem[];
    greenInfrastructure: ConstraintItem[];
  };
  nearbyDecisions?: {
    nearby: Array<{
      reference: string;
      address: string;
      proposal: string;
      decision: string;
      decisionDate?: string;
    }>;
  };
  borough?: string;
}

function getVerdictColors(verdict: string) {
  switch (verdict) {
    case 'likely_permitted':
      return { style: styles.verdictGreen, title: 'Likely Permitted Development' };
    case 'likely_needs_permission':
      return { style: styles.verdictRed, title: 'Likely Needs Planning Permission' };
    case 'unclear':
      return { style: styles.verdictAmber, title: 'Further Investigation Needed' };
    default:
      return { style: styles.verdictAmber, title: 'Unclear' };
  }
}

function generateMapboxURL(lat?: number, lng?: number, style: 'location' | 'constraints' = 'location'): string | null {
  if (!lat || !lng) return null;

  const token = process.env.MAPBOX_TOKEN || '';
  const baseStyle = 'satellite-v9';
  const marker = `pin-s+3b82f6(${lng},${lat})`;

  return `https://api.mapbox.com/styles/v1/mapbox/${baseStyle}/static/${marker}/${lng},${lat},16,0/600x400?access_token=${token}&logo=false&attribution=false`;
}

const PDFDocument = ({ data }: { data: ReportData }) => {
  const verdictColors = getVerdictColors(data.verdict);
  const refNumber = `PC-${data.date?.replace(/-/g, '')}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={{ width: 28, height: 28, backgroundColor: '#2D6A4F', borderRadius: 4, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ fontSize: 16, fontWeight: 'bold', color: 'white' }}>✓</Text>
            </View>
            <View>
              <Text style={styles.headerTitle}>PlanCheck</Text>
              <Text style={styles.headerMeta}>Professional Planning Assessment Report</Text>
            </View>
          </View>
          <View style={{ textAlign: 'right' }}>
            <Text style={styles.headerMeta}>Report ID: {refNumber}</Text>
            <Text style={styles.headerMeta}>Date: {data.date}</Text>
          </View>
        </View>

        {/* Verdict Box */}
        <View style={[styles.verdictBox, verdictColors.style]}>
          <Text style={styles.verdictTitle}>{verdictColors.title}</Text>
          <Text style={styles.verdictSummary}>{data.verdictSummary}</Text>
        </View>

        {/* Address & Site Info */}
        {data.address && (
          <View style={styles.addressInfo}>
            <Text style={[styles.text, { fontWeight: 'bold', color: '#2D6A4F', marginBottom: 8 }]}>Site Information</Text>
            <Text style={styles.addressRow}><Text style={{ fontWeight: 'bold' }}>Address:</Text> {data.address}</Text>
            {data.borough && <Text style={styles.addressRow}><Text style={{ fontWeight: 'bold' }}>Borough:</Text> {data.borough}</Text>}
            {data.lat && data.lng && <Text style={styles.addressRow}><Text style={{ fontWeight: 'bold' }}>Coordinates:</Text> {data.lat.toFixed(6)}, {data.lng.toFixed(6)}</Text>}
            {data.siteArea && <Text style={styles.addressRow}><Text style={{ fontWeight: 'bold' }}>Site Area:</Text> {data.siteArea}</Text>}
          </View>
        )}

        {/* Location Map */}
        {data.mapUrl && (
          <View style={{ marginBottom: 20 }} wrap={false}>
            <Text style={styles.sectionTitle}>Site Location</Text>
            <Image src={data.mapUrl} style={{ width: 515, height: 250, borderRadius: 4 }} />
          </View>
        )}

        {/* Property Constraints - Legacy 4-constraint view */}
        {data.constraints && (
          <View>
            <Text style={styles.sectionTitle}>Key Constraints Summary</Text>
            {data.constraints.detected.inFloodZone && (
              <View style={styles.constraintItem}>
                <Text style={styles.constraintIcon}>⚠</Text>
                <Text style={styles.text}>
                  Flood Zone: {data.constraints.constraints.floodZones[0]?.zoneType || 'Flood risk area'}
                </Text>
              </View>
            )}
            {data.constraints.detected.inConservationArea && (
              <View style={styles.constraintItem}>
                <Text style={styles.constraintIcon}>⚠</Text>
                <Text style={styles.text}>Conservation Area: Restricted development rights apply</Text>
              </View>
            )}
            {data.constraints.detected.article4Applies && (
              <View style={styles.constraintItem}>
                <Text style={styles.constraintIcon}>⚠</Text>
                <Text style={styles.text}>Article 4 Direction: Specific PD rights removed</Text>
              </View>
            )}
            {data.constraints.detected.nearbyListed && (
              <View style={styles.constraintItem}>
                <Text style={styles.constraintIcon}>ℹ</Text>
                <Text style={styles.text}>
                  Listed Buildings: {data.constraints.constraints.listedBuildings[0]?.name || 'Historic buildings'} nearby
                </Text>
              </View>
            )}
            {!data.constraints.detected.inFloodZone &&
              !data.constraints.detected.inConservationArea &&
              !data.constraints.detected.article4Applies &&
              !data.constraints.detected.nearbyListed && (
                <View style={styles.constraintItem}>
                  <Text style={styles.constraintIcon}>✓</Text>
                  <Text style={styles.text}>No major constraints detected</Text>
                </View>
              )}
          </View>
        )}

        {/* Expanded 18-Constraint View */}
        {data.allConstraints && (
          <View>
            <Text style={styles.sectionTitle}>Detailed Constraint Analysis</Text>

            {/* Heritage Constraints */}
            {data.allConstraints.heritage && data.allConstraints.heritage.length > 0 && (
              <View>
                <Text style={styles.subsectionTitle}>Heritage Designations</Text>
                {data.allConstraints.heritage.map((constraint, i) => (
                  <View key={i} style={styles.constraintCategory}>
                    <Text style={styles.constraintName}>{constraint.name}</Text>
                    {constraint.location && <Text style={styles.constraintDetail}>Location: {constraint.location}</Text>}
                    {constraint.distance && <Text style={styles.constraintDetail}>Distance: {constraint.distance}</Text>}
                    {constraint.impact && <Text style={styles.constraintDetail}>{constraint.impact}</Text>}
                  </View>
                ))}
              </View>
            )}

            {/* Environmental Constraints */}
            {data.allConstraints.environmental && data.allConstraints.environmental.length > 0 && (
              <View>
                <Text style={styles.subsectionTitle}>Environmental & Ecology</Text>
                {data.allConstraints.environmental.map((constraint, i) => (
                  <View key={i} style={styles.constraintCategory}>
                    <Text style={styles.constraintName}>{constraint.name}</Text>
                    {constraint.location && <Text style={styles.constraintDetail}>Location: {constraint.location}</Text>}
                    {constraint.distance && <Text style={styles.constraintDetail}>Distance: {constraint.distance}</Text>}
                    {constraint.impact && <Text style={styles.constraintDetail}>{constraint.impact}</Text>}
                  </View>
                ))}
              </View>
            )}

            {/* Development Constraints */}
            {data.allConstraints.development && data.allConstraints.development.length > 0 && (
              <View>
                <Text style={styles.subsectionTitle}>Development Controls</Text>
                {data.allConstraints.development.map((constraint, i) => (
                  <View key={i} style={styles.constraintCategory}>
                    <Text style={styles.constraintName}>{constraint.name}</Text>
                    {constraint.location && <Text style={styles.constraintDetail}>Location: {constraint.location}</Text>}
                    {constraint.distance && <Text style={styles.constraintDetail}>Distance: {constraint.distance}</Text>}
                    {constraint.impact && <Text style={styles.constraintDetail}>{constraint.impact}</Text>}
                  </View>
                ))}
              </View>
            )}

            {/* Green Infrastructure Constraints */}
            {data.allConstraints.greenInfrastructure && data.allConstraints.greenInfrastructure.length > 0 && (
              <View>
                <Text style={styles.subsectionTitle}>Green Infrastructure</Text>
                {data.allConstraints.greenInfrastructure.map((constraint, i) => (
                  <View key={i} style={styles.constraintCategory}>
                    <Text style={styles.constraintName}>{constraint.name}</Text>
                    {constraint.location && <Text style={styles.constraintDetail}>Location: {constraint.location}</Text>}
                    {constraint.distance && <Text style={styles.constraintDetail}>Distance: {constraint.distance}</Text>}
                    {constraint.impact && <Text style={styles.constraintDetail}>{constraint.impact}</Text>}
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* Legislation Section (prose) */}
        {data.legislationSection && (
          <View>
            <Text style={styles.sectionTitle}>Applicable Legislation</Text>
            <View style={{ backgroundColor: '#F9F9F9', padding: 12, marginBottom: 16 }}>
              <Text style={styles.text}>{data.legislationSection}</Text>
            </View>
          </View>
        )}

        {/* Applicable Legislation (legacy structured) */}
        {!data.legislationSection && data.applicableGPDO && (
          <View>
            <Text style={styles.sectionTitle}>Applicable Legislation</Text>
            <View style={{ backgroundColor: '#F9F9F9', padding: 12, marginBottom: 16 }}>
              <Text style={styles.text}>
                <Text style={{ fontWeight: 'bold' }}>Schedule:</Text> {data.applicableGPDO.schedule}
              </Text>
              <Text style={styles.text}>
                <Text style={{ fontWeight: 'bold' }}>Part:</Text> {data.applicableGPDO.part}
              </Text>
              <Text style={styles.text}>
                <Text style={{ fontWeight: 'bold' }}>Class:</Text> {data.applicableGPDO.class}
              </Text>
              <Text style={[styles.text, { marginTop: 6, color: '#555555' }]}>
                {data.applicableGPDO.description}
              </Text>
            </View>
          </View>
        )}

        {/* Permitted Limits Table */}
        {data.permittedLimits && data.permittedLimits.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Permitted Limits vs Your Project</Text>
            <View style={styles.table}>
              <View style={styles.tableRowHeader}>
                <Text style={[styles.tableCellHeader, { flex: 2 }]}>Parameter</Text>
                <Text style={[styles.tableCellHeader, { flex: 1.5 }]}>Permitted Limit</Text>
                <Text style={[styles.tableCellHeader, { flex: 1.5 }]}>Your Project</Text>
                <Text style={[styles.tableCellHeader, { flex: 0.8 }]}>Status</Text>
              </View>
              {data.permittedLimits.map((limit, i) => (
                <View key={i} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { flex: 2 }]}>{limit.parameter}</Text>
                  <Text style={[styles.tableCell, { flex: 1.5 }]}>{limit.limit}</Text>
                  <Text style={[styles.tableCell, { flex: 1.5 }]}>{limit.yourProject}</Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { flex: 0.8 },
                      limit.status === 'within_limits' ? styles.statusOk : limit.status === 'exceeds' ? styles.statusExceeds : styles.statusUnknown,
                    ]}
                  >
                    {limit.status === 'within_limits' && '✓ OK'}
                    {limit.status === 'exceeds' && '✗ Exceeds'}
                    {limit.status === 'unknown' && '? Check'}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Conditions Section (prose) */}
        {data.conditionsSection && (
          <View>
            <Text style={styles.sectionTitle}>Conditions</Text>
            <View style={styles.conditionCard}>
              <Text style={styles.conditionDetail}>{data.conditionsSection}</Text>
            </View>
          </View>
        )}

        {/* Conditions (legacy structured) */}
        {!data.conditionsSection && data.conditions && data.conditions.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Conditions</Text>
            {data.conditions.map((cond, i) => (
              <View key={i} style={styles.conditionCard}>
                <Text style={styles.conditionTitle}>{cond.condition}</Text>
                <Text style={styles.conditionDetail}>{cond.detail}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Prior Approval */}
        {data.priorApproval && (
          <View>
            <Text style={styles.sectionTitle}>Prior Approval</Text>
            <View style={[styles.riskBox, { backgroundColor: data.priorApproval.required ? '#FFF8E1' : '#E8F5E9' }]}>
              <Text style={[styles.text, { fontWeight: 'bold', color: data.priorApproval.required ? '#F57F17' : '#2E7D32' }]}>
                {data.priorApproval.required ? 'Required' : 'Not Required'}
              </Text>
              <Text style={[styles.text, { marginTop: 6, color: data.priorApproval.required ? '#F57F17' : '#2E7D32' }]}>
                {data.priorApproval.details}
              </Text>
            </View>
          </View>
        )}

        {/* Risks Section (prose) */}
        {data.risksSection && (
          <View>
            <Text style={styles.sectionTitle}>Risks & Grey Areas</Text>
            <View style={styles.riskBox}>
              <Text style={styles.riskText}>{data.risksSection}</Text>
            </View>
          </View>
        )}

        {/* Risks (legacy structured) */}
        {!data.risksSection && data.risks && data.risks.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Risks & Grey Areas</Text>
            {data.risks.map((risk, i) => (
              <View key={i} style={styles.riskBox}>
                <Text style={styles.riskText}>{risk}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Next Steps Section (prose) */}
        {data.nextStepsSection && (
          <View>
            <Text style={styles.sectionTitle}>Recommended Next Steps</Text>
            <View style={styles.conditionCard}>
              <Text style={styles.conditionDetail}>{data.nextStepsSection}</Text>
            </View>
          </View>
        )}

        {/* Next Steps (legacy structured) */}
        {!data.nextStepsSection && data.nextSteps && data.nextSteps.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Recommended Next Steps</Text>
            {data.nextSteps.map((step, i) => (
              <View key={i} style={styles.stepCard}>
                <View style={[styles.stepNumber, {
                  backgroundColor: step.priority === 'high' ? '#FFEBEE' : step.priority === 'medium' ? '#FFF8E1' : '#E8F5E9',
                  color: step.priority === 'high' ? '#E53935' : step.priority === 'medium' ? '#F57F17' : '#2E7D32',
                }]}>
                  <Text>{i + 1}</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>{step.step}</Text>
                  <Text style={styles.stepDetail}>{step.detail}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Similar Decisions */}
        {data.nearbyDecisions && data.nearbyDecisions.nearby && data.nearbyDecisions.nearby.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Similar Recent Decisions in {data.borough}</Text>
            <View style={styles.table}>
              <View style={styles.tableRowHeader}>
                <Text style={[styles.tableCellHeader, { flex: 1.5 }]}>Reference</Text>
                <Text style={[styles.tableCellHeader, { flex: 3 }]}>Proposal</Text>
                <Text style={[styles.tableCellHeader, { flex: 1 }]}>Decision</Text>
              </View>
              {data.nearbyDecisions.nearby.slice(0, 5).map((decision, i) => (
                <View key={i} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { flex: 1.5, fontSize: 9, fontFamily: 'Courier' }]}>{decision.reference}</Text>
                  <Text style={[styles.tableCell, { flex: 3 }]}>
                    {decision.proposal?.substring(0, 80)}...
                  </Text>
                  <Text style={[styles.tableCell, { flex: 1, fontSize: 9, fontWeight: 'bold', color: decision.decision === 'Approved' || decision.decision === 'granted' ? '#2E7D32' : '#C62828' }]}>
                    {decision.decision}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimer_title}>Disclaimer</Text>
          <Text>
            {data.disclaimer || 'This report is based on the General Permitted Development Order (England) 2015 as amended. It provides guidance only and is not formal legal or planning advice. Permitted development rights can vary based on local conditions, previous planning history, and other factors not covered in this assessment. Always confirm with your local planning authority before commencing work.'}
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>PlanCheck Professional Assessment Report | Report ID: {refNumber}</Text>
        </View>
      </Page>
    </Document>
  );
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { report, constraints, nearbyDecisions, borough } = body;

    if (!report) {
      return NextResponse.json({ error: 'Report data required' }, { status: 400 });
    }

    // Generate map URL for react-pdf to fetch directly
    const lat = report.lat;
    const lng = report.lng;
    const mapUrl = (lat && lng) ? generateMapboxURL(lat, lng, 'location') : null;

    // Combine all data for PDF generation
    const pdfData: ReportData = {
      ...report,
      constraints,
      nearbyDecisions,
      borough,
      mapUrl: mapUrl || undefined,
    };

    // Generate PDF buffer
    const pdfBuffer = await renderToBuffer(<PDFDocument data={pdfData} />);
    const uint8 = new Uint8Array(pdfBuffer);

    return new NextResponse(uint8, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="plancheck-report.pdf"',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error: any) {
    console.error('PDF generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF', detail: error.message },
      { status: 500 }
    );
  }
}
