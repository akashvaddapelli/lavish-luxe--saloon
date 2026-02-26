import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function generateCalendarLink(booking: Record<string, unknown>): string {
  const date = String(booking.booking_date).replace(/-/g, "");
  const time = String(booking.booking_time).replace(/:/g, "").slice(0, 4) + "00";
  const startDt = `${date}T${time}`;
  // Add duration
  const dur = Number(booking.duration_minutes) || 60;
  const endMinutes = parseInt(time.slice(0, 2)) * 60 + parseInt(time.slice(2, 4)) + dur;
  const endH = String(Math.floor(endMinutes / 60)).padStart(2, "0");
  const endM = String(endMinutes % 60).padStart(2, "0");
  const endDt = `${date}T${endH}${endM}00`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `LUXE Salon — ${booking.service_name || "Appointment"}`,
    dates: `${startDt}/${endDt}`,
    details: `Booking Ref: ${booking.booking_ref}\nStylist: ${booking.stylist_name || "Any Available"}\nAmount: ₹${booking.amount}`,
    location: "LUXE Unisex Salon & Spa, Bandra West, Mumbai",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function buildEmailHtml(booking: Record<string, unknown>, calendarLink: string): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0C0A08;font-family:'Helvetica Neue',Arial,sans-serif;color:#F0E6D0;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;">
    <div style="text-align:center;padding:24px 0;border-bottom:1px solid rgba(201,168,76,0.2);">
      <span style="font-size:24px;font-weight:600;letter-spacing:6px;color:#C9A84C;">✦ LUXE</span>
      <p style="font-size:10px;letter-spacing:3px;color:#6B6055;margin:8px 0 0;">EST. 2008 · GROOMING ATELIER</p>
    </div>

    <div style="text-align:center;padding:32px 0;">
      <div style="font-size:48px;margin-bottom:16px;">✓</div>
      <h1 style="font-size:28px;font-weight:300;font-style:italic;color:#F0E6D0;margin:0;">Booking Confirmed</h1>
    </div>

    <div style="background:#1A1714;border:1px solid rgba(201,168,76,0.15);border-radius:12px;padding:24px;margin-bottom:24px;">
      <p style="font-size:11px;letter-spacing:2px;color:#C9A84C;margin:0 0 16px;text-transform:uppercase;">Booking Details</p>
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px 0;color:#9A8E7C;font-size:13px;">Booking ID</td><td style="padding:8px 0;text-align:right;color:#F0E6D0;font-size:14px;font-weight:500;">${booking.booking_ref}</td></tr>
        <tr><td style="padding:8px 0;color:#9A8E7C;font-size:13px;">Service</td><td style="padding:8px 0;text-align:right;color:#F0E6D0;font-size:14px;">${booking.service_name || "—"}</td></tr>
        <tr><td style="padding:8px 0;color:#9A8E7C;font-size:13px;">Date</td><td style="padding:8px 0;text-align:right;color:#F0E6D0;font-size:14px;">${booking.booking_date}</td></tr>
        <tr><td style="padding:8px 0;color:#9A8E7C;font-size:13px;">Time</td><td style="padding:8px 0;text-align:right;color:#F0E6D0;font-size:14px;">${booking.booking_time}</td></tr>
        <tr><td style="padding:8px 0;color:#9A8E7C;font-size:13px;">Stylist</td><td style="padding:8px 0;text-align:right;color:#F0E6D0;font-size:14px;">${booking.stylist_name || "Any Available"}</td></tr>
        <tr style="border-top:1px solid rgba(201,168,76,0.15);"><td style="padding:12px 0 8px;color:#C9A84C;font-size:14px;font-weight:500;">Total</td><td style="padding:12px 0 8px;text-align:right;color:#C9A84C;font-size:18px;font-weight:600;">₹${booking.amount}</td></tr>
      </table>
    </div>

    <div style="text-align:center;margin-bottom:24px;">
      <a href="${calendarLink}" target="_blank" rel="noopener noreferrer"
        style="display:inline-block;padding:14px 32px;background:#C9A84C;color:#0C0A08;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;text-decoration:none;border-radius:999px;">
        📅 ADD TO GOOGLE CALENDAR
      </a>
    </div>

    <div style="background:#1A1714;border:1px solid rgba(201,168,76,0.15);border-radius:12px;padding:20px;margin-bottom:24px;">
      <p style="font-size:11px;letter-spacing:2px;color:#C9A84C;margin:0 0 12px;text-transform:uppercase;">Visit Us</p>
      <p style="margin:0;font-size:14px;color:#9A8E7C;line-height:1.6;">
        LUXE Unisex Salon & Spa<br>
        123, Linking Road, Bandra West<br>
        Mumbai, Maharashtra 400050<br>
        📞 <a href="tel:+919876543210" style="color:#C9A84C;text-decoration:none;">+91 98765 43210</a>
      </p>
    </div>

    <div style="text-align:center;padding:24px 0;border-top:1px solid rgba(201,168,76,0.1);">
      <p style="font-size:11px;color:#6B6055;margin:0;">Need to reschedule? Cancel at least 2 hours before your appointment.</p>
      <p style="font-size:10px;color:#6B6055;margin:8px 0 0;">© 2025 LUXE Unisex Salon & Spa. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const { booking_id } = await req.json();
    if (!booking_id) {
      return new Response(
        JSON.stringify({ error: "booking_id is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch booking with service and stylist names
    const { data: booking, error: fetchErr } = await adminClient
      .from("bookings")
      .select("*, services(name), stylists(name)")
      .eq("id", booking_id)
      .single();

    if (fetchErr || !booking) {
      return new Response(
        JSON.stringify({ error: "Booking not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const enriched = {
      ...booking,
      service_name: (booking as any).services?.name || "Appointment",
      stylist_name: (booking as any).stylists?.name || "Any Available",
    };

    if (!booking.customer_email) {
      return new Response(
        JSON.stringify({ success: false, message: "No customer email on booking" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!resendApiKey) {
      console.log("RESEND_API_KEY not configured — skipping email send");
      return new Response(
        JSON.stringify({ success: false, message: "Email service not configured (RESEND_API_KEY missing)" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const calendarLink = generateCalendarLink(enriched);
    const html = buildEmailHtml(enriched, calendarLink);

    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "LUXE Salon <bookings@luxesalon.in>",
        to: [booking.customer_email],
        subject: `✦ Booking Confirmed — ${enriched.service_name} on ${booking.booking_date}`,
        html,
      }),
    });

    const emailResult = await emailRes.json();
    if (!emailRes.ok) {
      console.error("Resend error:", emailResult);
    }

    return new Response(
      JSON.stringify({ success: emailRes.ok, emailResult }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
