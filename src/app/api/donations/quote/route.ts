import { NextRequest, NextResponse } from "next/server";
import { DONATION_USD_PLANS, getDonationQuote } from "@/lib/donation-exchange";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const amountUsd = Number(request.nextUrl.searchParams.get("usd"));
  if (!(DONATION_USD_PLANS as readonly number[]).includes(amountUsd)) return NextResponse.json({ error: "Plan inválido." }, { status: 400 });
  try {
    return NextResponse.json(await getDonationQuote(amountUsd), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "No fue posible consultar la TRM vigente. Intenta nuevamente más tarde." }, { status: 503 });
  }
}
