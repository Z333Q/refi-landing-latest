import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface InvestorFormData {
  full_name: string;
  email: string;
  phone?: string;
  company?: string;
  investor_type: string;
  investment_range: string;
  interest_level: string;
  funding_timeline?: string;
  areas_of_interest?: string[];
  how_heard?: string;
  additional_notes?: string;
  accredited_investor: boolean;
  created_at: string;
}

const MAX_FIELD_LENGTH = 500;

function esc(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .slice(0, MAX_FIELD_LENGTH)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isAuthorizedCaller(req: Request): boolean {
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey) return false;
  const header = req.headers.get("Authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "").trim();
  if (token.length !== serviceRoleKey.length) return false;
  // constant-time-ish comparison
  let diff = 0;
  for (let i = 0; i < token.length; i++) {
    diff |= token.charCodeAt(i) ^ serviceRoleKey.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ success: false, error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Only the database trigger (which presents the service role key) may send notifications.
  if (!isAuthorizedCaller(req)) {
    return new Response(
      JSON.stringify({ success: false, error: "Unauthorized" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const { record } = await req.json() as { record: InvestorFormData };

    if (!record || typeof record !== "object") {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid payload" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const emailBody = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #10B981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .field { margin-bottom: 15px; }
            .label { font-weight: bold; color: #555; }
            .value { margin-top: 5px; color: #222; }
            .section { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚀 New Investor Form Submission</h1>
            </div>
            <div class="content">
              <p>A new investor has submitted the form on ReFi Trading. Here are the details:</p>

              <div class="section">
                <h2>Contact Information</h2>
                <div class="field">
                  <div class="label">Full Name:</div>
                  <div class="value">${esc(record.full_name)}</div>
                </div>
                <div class="field">
                  <div class="label">Email:</div>
                  <div class="value">${esc(record.email)}</div>
                </div>
                ${record.phone ? `
                <div class="field">
                  <div class="label">Phone:</div>
                  <div class="value">${esc(record.phone)}</div>
                </div>
                ` : ''}
                ${record.company ? `
                <div class="field">
                  <div class="label">Company:</div>
                  <div class="value">${esc(record.company)}</div>
                </div>
                ` : ''}
              </div>

              <div class="section">
                <h2>Investment Profile</h2>
                <div class="field">
                  <div class="label">Investor Type:</div>
                  <div class="value">${esc(record.investor_type)}</div>
                </div>
                <div class="field">
                  <div class="label">Investment Range:</div>
                  <div class="value">${esc(record.investment_range)}</div>
                </div>
                <div class="field">
                  <div class="label">Interest Level:</div>
                  <div class="value">${esc(record.interest_level)}</div>
                </div>
                ${record.funding_timeline ? `
                <div class="field">
                  <div class="label">Funding Timeline:</div>
                  <div class="value">${esc(record.funding_timeline)}</div>
                </div>
                ` : ''}
                <div class="field">
                  <div class="label">Accredited Investor:</div>
                  <div class="value">${record.accredited_investor ? 'Yes' : 'No'}</div>
                </div>
              </div>

              ${record.areas_of_interest && record.areas_of_interest.length > 0 ? `
              <div class="section">
                <h2>Areas of Interest</h2>
                <div class="value">
                  <ul>
                    ${record.areas_of_interest.slice(0, 50).map(area => `<li>${esc(area)}</li>`).join('')}
                  </ul>
                </div>
              </div>
              ` : ''}

              ${record.how_heard ? `
              <div class="section">
                <h2>Source</h2>
                <div class="field">
                  <div class="label">How they heard about ReFi Trading:</div>
                  <div class="value">${esc(record.how_heard)}</div>
                </div>
              </div>
              ` : ''}

              ${record.additional_notes ? `
              <div class="section">
                <h2>Additional Notes</h2>
                <div class="value">${esc(record.additional_notes).replace(/\n/g, '<br>')}</div>
              </div>
              ` : ''}

              <div class="section">
                <p style="color: #666; font-size: 0.9em;">
                  Submitted at: ${new Date(record.created_at).toLocaleString('en-US', {
                    dateStyle: 'full',
                    timeStyle: 'long'
                  })}
                </p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    const resendApiKey = Deno.env.get('RESEND_API_KEY');

    if (!resendApiKey) {
      console.error('RESEND_API_KEY not configured');
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Email service not configured'
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: 'ReFi Trading <notifications@refi.trading>',
        to: ['zeshan@refi.trading'],
        subject: `New Investor Form: ${String(record.full_name ?? '').replace(/[\r\n]/g, ' ').slice(0, 120)} - ${String(record.interest_level ?? '').replace(/[\r\n]/g, ' ').slice(0, 60)}`,
        html: emailBody,
      }),
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.text();
      console.error('Failed to send email:', errorData);
      throw new Error(`Email API error: ${emailResponse.status}`);
    }

    const emailData = await emailResponse.json();

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Email notification sent successfully',
        emailId: emailData.id
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in notify-investor-form function:', error);

    return new Response(
      JSON.stringify({
        success: false,
        error: 'Notification could not be sent'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
