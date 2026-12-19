import { createSupabaseAdminClient } from "../../src/lib/supabase/admin";
import { sendWelcome } from "../../src/lib/subscription-welcome";

export const config = { schedule: "*/5 * * * *" };

export default async function deliverWelcomes() {
  if (process.env.SUBSCRIPTION_WELCOME_ENABLED !== "true") return;
  const db = createSupabaseAdminClient();
  const { data, error } = await db.from("donations")
    .select("id,orders!inner(customer_email)").eq("welcome_state", "pending")
    .eq("orders.status", "approved").order("created_at").limit(5)
    .returns<Array<{ id: string; orders: { customer_email: string } }>>();
  if (error) throw Error("Welcome queue unavailable");
  if (!data?.length) return;
  const { GMAIL_CLIENT_ID: client_id, GMAIL_CLIENT_SECRET: client_secret, GMAIL_REFRESH_TOKEN: refresh_token } = process.env;
  if (!client_id || !client_secret || !refresh_token) throw Error("Welcome mail credentials missing");
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", body: new URLSearchParams({ client_id, client_secret, refresh_token, grant_type: "refresh_token" }),
    signal: AbortSignal.timeout(8000),
  });
  const token = response.ok && (await response.json()).access_token;
  if (!token) throw Error("Welcome mail authorization unavailable");
  for (const gift of data) {
    const claim = await db.from("donations").update({ welcome_state: "sending" }).eq("id", gift.id).eq("welcome_state", "pending").select("id").maybeSingle();
    if (claim.error) throw Error("Welcome claim unavailable");
    if (!claim.data) continue;
    let state = "sent";
    try { await sendWelcome(gift.orders.customer_email, token); }
    catch { state = "review"; }
    const result = await db.from("donations").update({ welcome_state: state }).eq("id", gift.id).eq("welcome_state", "sending");
    if (result.error || state === "review") throw Error("Welcome delivery needs reconciliation");
  }
}
