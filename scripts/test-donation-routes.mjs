import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
const require = createRequire(import.meta.url);
function load(path, mocks) {
  const code = stripTypeScriptTypes(readFileSync(path, "utf8"))
    .replace(/import \{([^}]+)\} from "([^"]+)";/g, 'const {$1} = require("$2");')
    .replace(/export /g, "") + "\nexports.POST = POST;";
  const exports = {};
  new Function("require", "exports", code)((name) => mocks[name] ?? require(name), exports);
  return exports;
}
const next = { NextResponse: { json: (body, init) => Response.json(body, init) } };
let sideEffects = 0;
const mocks = {
  "next/server": next,
  "@/lib/supabase/admin": { createSupabaseAdminClient() { sideEffects++; throw Error("Unexpected DB access"); } },
  "@/lib/wompi": { wompiEnvironment: () => ({ mode: "test", apiUrl: "https://sandbox.example/v1" }) },
  "@/lib/donation-exchange": { DONATION_USD_PLANS: [3, 5, 10, 20, 70], getDonationQuote: async () => ({ amountCop: 20000 }) },
};
const originalFetch = globalThis.fetch;
globalThis.fetch = async () => { sideEffects++; throw Error("Unexpected remote call"); };
let route = load("src/app/api/wompi/recurring/route.ts", mocks);
async function submit(changes = {}) {
  const form = new FormData();
  for (const [key, value] of Object.entries({ amount: "20000", amount_usd: "5", frequency: "monthly", accept_variable_amount: "true", ...changes })) form.set(key, value);
  return route.POST({ headers: new Headers(), url: "https://example.test/api", formData: async () => form });
}
assert.equal((await submit({ amount: "19000" })).status, 409);
assert.equal((await submit({ accept_variable_amount: "false" })).status, 400);
assert.equal((await submit({ frequency: "annual" })).status, 400);
assert.equal((await submit({ amount_usd: "4" })).status, 400);
mocks["@/lib/donation-exchange"].getDonationQuote = async () => { throw Error("FX outage"); };
route = load("src/app/api/wompi/recurring/route.ts", mocks);
assert.equal((await submit()).status, 503);
assert.equal(sideEffects, 0);

process.env.CRON_SECRET = "local-test";
process.env.WOMPI_PUBLIC_KEY = "pub_test_fixture";
process.env.WOMPI_PRIVATE_KEY = "prv_test_fixture";
process.env.WOMPI_INTEGRITY_SECRET = "test_integrity_fixture";
const processed = [];
const claims = [];
const cop = { id: "cop", amount_cop: 15000, amount_usd: null };
const usd = Array.from({ length: 25 }, (_, i) => ({ id: `usd-${i}`, amount_usd: 5 }));
mocks["@/lib/donation-exchange"].subscriptionAmount = async (sub) => { processed.push(sub.id); if (sub.amount_usd) throw Error("FX outage"); return sub.amount_cop; };
mocks["@/lib/supabase/admin"].createSupabaseAdminClient = () => ({ from() {
  let claimed;
  const chain = { select() { return chain; }, eq(key, value) { if (key === "id") claimed = value; return chain; }, lte() { return chain; }, order() { return chain; }, limit() { return chain; },
    is: async () => ({ data: [cop] }), not: async () => ({ data: usd }),
    update() { return chain; }, maybeSingle: async () => { claims.push(claimed); return { data: null }; } };
  return chain;
} });
globalThis.fetch = async () => Response.json({ data: { presigned_acceptance: { acceptance_token: "test" }, presigned_personal_data_auth: { acceptance_token: "test" } } });
const cron = load("src/app/api/cron/wompi-donations/route.ts", mocks);
const response = await cron.POST({ headers: new Headers({ authorization: "Bearer local-test" }) });
assert.equal(response.status, 200);
assert.equal(processed.length, 26);
assert.deepEqual(claims, ["cop"], "FX failure must not claim or write USD subscriptions");
assert.equal((await response.json()).results.filter((result) => result.status === "rate_unavailable").length, 25);
globalThis.fetch = originalFetch;
const ui = readFileSync("src/app/App.tsx", "utf8");
assert.match(ui, /setQuoteRevision\(\(value\) => value \+ 1\)/);
assert.match(ui, /\[selectedTier, quoteRevision\]/);
console.log("Donation route tests passed (mocked external boundaries)");
