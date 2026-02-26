import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Find bookings where booking_date is tomorrow and reminder not sent
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    const { data: bookings, error: fetchErr } = await adminClient
      .from("bookings")
      .select("*, services(name), stylists(name)")
      .eq("booking_date", tomorrowStr)
      .eq("reminder_sent", false)
      .in("status", ["confirmed", "pending"]);

    if (fetchErr) {
      console.error("Error fetching bookings:", fetchErr);
      return new Response(
        JSON.stringify({ error: "Failed to fetch bookings" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!bookings || bookings.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No reminders to send", count: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let sentCount = 0;
    const errors: string[] = [];

    for (const booking of bookings) {
      const serviceName = (booking as any).services?.name || "your appointment";
      const stylistName = (booking as any).stylists?.name || "your stylist";

      // Send push notification if user_id exists
      if (booking.user_id) {
        try {
          await fetch(`${supabaseUrl}/functions/v1/send-push-notification`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${supabaseServiceKey}`,
            },
            body: JSON.stringify({
              user_id: booking.user_id,
              title: "✦ Appointment Tomorrow",
              body: `${serviceName} with ${stylistName} at ${booking.booking_time}`,
              url: "/profile/bookings",
            }),
          });
        } catch (pushErr) {
          console.error(`Push failed for booking ${booking.id}:`, pushErr);
        }
      }

      // Send email reminder if customer_email exists
      if (booking.customer_email) {
        const resendApiKey = Deno.env.get("RESEND_API_KEY");
        if (resendApiKey) {
          try {
            await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${resendApiKey}`,
              },
              body: JSON.stringify({
                from: "LUXE Salon <reminders@luxesalon.in>",
                to: [booking.customer_email],
                subject: `⏰ Reminder: ${serviceName} tomorrow at ${booking.booking_time}`,
                html: `
                  <div style="background:#0C0A08;color:#F0E6D0;padding:32px;font-family:Arial,sans-serif;max-width:500px;margin:0 auto;">
                    <div style="text-align:center;margin-bottom:24px;">
                      <span style="color:#C9A84C;font-size:22px;letter-spacing:4px;font-weight:600;">✦ LUXE</span>
                    </div>
                    <h2 style="font-size:22px;font-weight:300;text-align:center;margin:0 0 24px;">Your appointment is tomorrow</h2>
                    <div style="background:#1A1714;border:1px solid rgba(201,168,76,0.15);border-radius:12px;padding:20px;">
                      <p style="margin:8px 0;"><strong style="color:#C9A84C;">Service:</strong> ${serviceName}</p>
                      <p style="margin:8px 0;"><strong style="color:#C9A84C;">Date:</strong> ${booking.booking_date}</p>
                      <p style="margin:8px 0;"><strong style="color:#C9A84C;">Time:</strong> ${booking.booking_time}</p>
                      <p style="margin:8px 0;"><strong style="color:#C9A84C;">Stylist:</strong> ${stylistName}</p>
                      <p style="margin:8px 0;"><strong style="color:#C9A84C;">Ref:</strong> ${booking.booking_ref}</p>
                    </div>
                    <p style="text-align:center;font-size:12px;color:#6B6055;margin-top:24px;">Need to reschedule? Cancel at least 2 hours before.</p>
                  </div>
                `,
              }),
            });
          } catch (emailErr) {
            console.error(`Email failed for booking ${booking.id}:`, emailErr);
            errors.push(`Email failed: ${booking.id}`);
          }
        }
      }

      // Mark reminder as sent
      const { error: updateErr } = await adminClient
        .from("bookings")
        .update({ reminder_sent: true })
        .eq("id", booking.id);

      if (updateErr) {
        errors.push(`Update failed: ${booking.id}`);
      } else {
        sentCount++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Sent ${sentCount} reminder(s)`,
        count: sentCount,
        total: bookings.length,
        errors: errors.length > 0 ? errors : undefined,
      }),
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
