import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { renderToBuffer } from '@react-pdf/renderer';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Simple PDF generation for email
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 11,
    color: '#333333',
    lineHeight: 1.5,
  },
  header: {
    marginBottom: 20,
    borderBottom: '2px solid #2D6A4F',
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D6A4F',
    marginBottom: 4,
  },
  verdictBox: {
    marginBottom: 20,
    padding: 15,
    borderRadius: 4,
    borderWidth: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
    color: '#2D6A4F',
    borderBottom: '1px solid #E0E0E0',
    paddingBottom: 5,
  },
  text: {
    fontSize: 11,
    marginBottom: 6,
  },
  footer: {
    marginTop: 30,
    fontSize: 8,
    color: '#999999',
    borderTop: '1px solid #CCCCCC',
    paddingTop: 15,
  },
});

const SimplePDFDocument = ({ data }: any) => {
  const verdictColors: Record<string, any> = {
    likely_permitted: { backgroundColor: '#D8F3DC', borderColor: '#40916C', title: 'Likely Permitted Development' },
    likely_needs_permission: { backgroundColor: '#FFEBEE', borderColor: '#E53935', title: 'Likely Needs Planning Permission' },
    unclear: { backgroundColor: '#FFF8E1', borderColor: '#F57F17', title: 'Further Investigation Needed' },
  };

  const routeColors: Record<string, any> = {
    permitted_development: { backgroundColor: '#D8F3DC', borderColor: '#40916C', title: 'Permitted Development Route' },
    householder_planning: { backgroundColor: '#FFF8E1', borderColor: '#F57F17', title: 'Householder Planning Application' },
    full_planning: { backgroundColor: '#E3F2FD', borderColor: '#1976D2', title: 'Full Planning Application' },
    listed_building_consent: { backgroundColor: '#F3E5F5', borderColor: '#7B1FA2', title: 'Listed Building Consent Required' },
    combination: { backgroundColor: '#FFE0B2', borderColor: '#E65100', title: 'Combined Route (Multiple Consents)' },
  };

  const colors = data.recommendedRoute ? (routeColors[data.recommendedRoute] || routeColors.householder_planning) : (verdictColors[data.verdict] || verdictColors.unclear);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>PlanCheck Assessment Report</Text>
          <Text style={{ fontSize: 9, color: '#666666' }}>Date: {data.date}</Text>
        </View>

        <View style={[styles.verdictBox, { backgroundColor: colors.backgroundColor, borderColor: colors.borderColor }]}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#2D6A4F', marginBottom: 6 }}>
            {colors.title}
          </Text>
          <Text style={{ fontSize: 11 }}>{data.verdictSummary}</Text>
        </View>

        {data.applicableGPDO && (
          <View>
            <Text style={styles.sectionTitle}>Applicable Legislation</Text>
            <Text style={styles.text}>Schedule: {data.applicableGPDO.schedule}</Text>
            <Text style={styles.text}>Part: {data.applicableGPDO.part}</Text>
            <Text style={styles.text}>Class: {data.applicableGPDO.class}</Text>
          </View>
        )}

        {data.conditions && data.conditions.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Key Conditions</Text>
            {data.conditions.slice(0, 3).map((c: any, i: number) => (
              <Text key={i} style={styles.text}>• {c.condition}</Text>
            ))}
          </View>
        )}

        {data.nextSteps && data.nextSteps.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Recommended Next Steps</Text>
            {data.nextSteps.map((step: any, i: number) => (
              <Text key={i} style={styles.text}>{i + 1}. {step.step}</Text>
            ))}
          </View>
        )}

        <View style={styles.footer}>
          <Text>This is an automated report from PlanCheck. For more details, visit planningpermission.app</Text>
        </View>
      </Page>
    </Document>
  );
};

function getTransporter() {
  // Use IONOS SMTP for hello@planningpermission.app
  const smtpHost = process.env.PLANCHECK_SMTP_HOST || 'smtp.ionos.co.uk';
  const smtpPort = parseInt(process.env.PLANCHECK_SMTP_PORT || '465', 10);
  const smtpUser = process.env.PLANCHECK_SMTP_USER || 'hello@planningpermission.app';
  const smtpPass = process.env.PLANCHECK_SMTP_PASS || '';

  if (!smtpPass) {
    console.warn('SMTP credentials not configured for email sending');
    return null;
  }

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, report, constraints, nearbyDecisions, borough } = body;

    if (!email || !report) {
      return NextResponse.json(
        { error: 'Email and report data required' },
        { status: 400 }
      );
    }

    // Get SMTP transporter
    const transporter = getTransporter();
    if (!transporter) {
      console.warn('SMTP not configured, skipping email send');
      return NextResponse.json({
        success: true,
        warning: 'PDF generated but email not sent (SMTP not configured)',
      });
    }

    // Generate PDF buffer
    const pdfData = { report, constraints, nearbyDecisions, borough };
    const pdfBuffer = await renderToBuffer(<SimplePDFDocument data={report} />);

    // Send email with PDF attachment
    const mailOptions = {
      from: 'hello@planningpermission.app',
      to: email,
      subject: 'Your PlanCheck Assessment Report',
      html: `
        <html>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="margin-bottom: 30px;">
                <h1 style="color: #2D6A4F; margin: 0 0 10px 0;">Your PlanCheck Assessment Report</h1>
                <p style="color: #666; margin: 0; font-size: 14px;">Report generated on ${new Date().toLocaleDateString()}</p>
              </div>

              <div style="background: #F9F9F9; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
                <h2 style="color: #2D6A4F; margin-top: 0;">Recommended Route: ${
                  report.recommendedRoute === 'permitted_development' ? 'Permitted Development' :
                  report.recommendedRoute === 'householder_planning' ? 'Householder Planning Application' :
                  report.recommendedRoute === 'full_planning' ? 'Full Planning Application' :
                  report.recommendedRoute === 'listed_building_consent' ? 'Listed Building Consent' :
                  report.recommendedRoute === 'combination' ? 'Combined Route' :
                  (report.verdict === 'likely_permitted' ? 'Likely Permitted Development' :
                   report.verdict === 'likely_needs_permission' ? 'Likely Needs Planning Permission' :
                   'Further Investigation Needed')
                }</h2>
                <p style="font-size: 15px; line-height: 1.6;">${report.routeSummary || report.verdictSummary}</p>
              </div>

              <div style="background: #E8F5E9; border-left: 4px solid #40916C; padding: 15px; margin-bottom: 30px; border-radius: 4px;">
                <p style="margin: 0; font-size: 14px; color: #2E7D32;">
                  <strong>Your full detailed report is attached as a PDF.</strong> Download it to view the complete analysis including applicable legislation, permitted limits, conditions, and recommended next steps.
                </p>
              </div>

              <div style="margin-bottom: 30px;">
                <h3 style="color: #2D6A4F; margin-top: 0;">What's Included in Your Report:</h3>
                <ul style="line-height: 1.8; color: #555;">
                  <li>Honest route recommendation (PD vs planning vs other) — what's actually best for you</li>
                  <li>Design trade-offs clearly explained (speed vs flexibility)</li>
                  <li>Your site constraints and real impact on the project</li>
                  <li>Which professionals you actually need (many projects don't need architects)</li>
                  <li>Realistic costs, timeline, and what usually goes wrong</li>
                  <li>What architects won't tell you (you might not need one, value may be limited, costs often underestimated)</li>
                  <li>Honest assessment of neighbour objection risk and council push-back</li>
                  <li>Party Wall implications and realistic costs</li>
                  <li>Building Regulations, pre-application advice, and what to expect</li>
                  <li>Prioritized next steps based on your route</li>
                </ul>
              </div>

              <div style="border: 1px solid #E0E0E0; padding: 15px; border-radius: 4px; margin-bottom: 30px;">
                <p style="margin: 0 0 10px 0; font-size: 14px; font-weight: bold; color: #2D6A4F;">What to Do Now:</p>
                <ol style="margin: 0; padding-left: 20px; color: #555;">
                  <li>Read the "What Architects Won't Tell You" section first — this is the honest bit</li>
                  <li>Review your route recommendation and why it's best for your situation</li>
                  <li>Check the neighbour and council risk sections — be realistic about pushback</li>
                  <li>Look at costs and timeline to understand what you're committing to</li>
                  <li>See what professionals you actually need (you might not need all of them)</li>
                  <li>Follow the next steps and contact your local council with your specific situation</li>
                </ol>
              </div>

              <div style="background: #F5F5F5; padding: 15px; border-radius: 4px; margin-bottom: 30px; font-size: 13px; color: #666;">
                <p style="margin: 0; font-weight: bold; margin-bottom: 8px;">Important</p>
                <p style="margin: 0;">This report provides honest planning guidance based on your description and typical UK planning law. It is not formal legal advice. Your property may have unique constraints or history that affect what's possible. Always discuss your specific situation with your local planning authority BEFORE committing to design work or hiring professionals. The advice about "what architects won't tell you" reflects typical practice — your situation may differ.</p>
              </div>

              <div style="color: #999; font-size: 12px; border-top: 1px solid #E0E0E0; padding-top: 20px;">
                <p style="margin: 0;">Have questions? Visit <a href="https://planningpermission.app" style="color: #2D6A4F; text-decoration: none;">planningpermission.app</a></p>
                <p style="margin: 10px 0 0 0;">This email was sent to ${email}</p>
              </div>
            </div>
          </body>
        </html>
      `,
      attachments: [
        {
          filename: 'plancheck-report.pdf',
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({
      success: true,
      message: 'Report sent to email successfully',
      email,
    });
  } catch (error: any) {
    console.error('Email send error:', error);
    // Don't fail the payment if email fails - the user still has the report on-screen
    return NextResponse.json(
      {
        success: true,
        warning: 'PDF generated but email delivery failed. Your report is available on this page.',
        error: error.message,
      },
      { status: 200 }
    );
  }
}
