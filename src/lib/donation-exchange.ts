export const DONATION_USD_PLANS = [3, 5, 10, 20, 70] as const;
export type DonationQuote = { amountUsd: number; amountCop: number; rate: number; validFrom: string; validUntil: string };

export async function getDonationQuote(amountUsd: number, fetcher: typeof fetch = fetch, now = new Date()): Promise<DonationQuote> {
  if (!(DONATION_USD_PLANS as readonly number[]).includes(amountUsd)) throw new Error("Plan inválido.");
  // TRM validity is expressed in Colombian calendar dates, including weekends.
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const url = new URL("https://www.datos.gov.co/resource/32sa-8pi3.json");
  url.searchParams.set("$where", `vigenciadesde <= '${day}T00:00:00' AND vigenciahasta >= '${day}T00:00:00'`);
  url.searchParams.set("$order", "vigenciadesde DESC");
  url.searchParams.set("$limit", "1");
  const response = await fetcher(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("No fue posible consultar la TRM vigente.");
  const rows = await response.json();
  const row = Array.isArray(rows) ? rows[0] : null;
  const rate = Number(row?.valor);
  const validFrom = typeof row?.vigenciadesde === "string" ? row.vigenciadesde.slice(0, 10) : "";
  const validUntil = typeof row?.vigenciahasta === "string" ? row.vigenciahasta.slice(0, 10) : "";
  if (!Number.isFinite(rate) || rate <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(validFrom) || !/^\d{4}-\d{2}-\d{2}$/.test(validUntil) || validFrom > day || validUntil < day) throw new Error("No hay una TRM vigente disponible.");
  const amountCop = Math.round(amountUsd * rate);
  if (!Number.isSafeInteger(amountCop) || amountCop < 1000 || amountCop > 50_000_000) throw new Error("Monto convertido fuera de rango.");
  return { amountUsd, amountCop, rate, validFrom, validUntil };
}

export async function subscriptionAmount(subscription: { amount_cop: number; amount_usd?: number | null }, quote = getDonationQuote) {
  return subscription.amount_usd == null ? subscription.amount_cop : (await quote(subscription.amount_usd)).amountCop;
}
