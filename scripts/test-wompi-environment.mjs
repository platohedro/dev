import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { wompiEnvironment } from "../src/lib/wompi.ts";

assert.deepEqual(wompiEnvironment("pub_prod_example"), { mode: "prod", apiUrl: "https://production.wompi.co/v1" });
assert.deepEqual(wompiEnvironment("pub_test_example"), { mode: "test", apiUrl: "https://sandbox.wompi.co/v1" });
for (const key of [undefined, "", "prv_prod_example", "pub_test_", " pub_prod_example"]) {
  assert.equal(wompiEnvironment(key), null);
}

const acceptanceRoute = readFileSync(new URL("../src/app/api/wompi/acceptance/route.ts", import.meta.url), "utf8");
assert.match(acceptanceRoute, /\/merchants\/info`/);
assert.match(acceptanceRoute, /"x-merchant-public-key": publicKey/);

for (const locale of ["es", "en"]) {
  const messages = JSON.parse(readFileSync(new URL(`../src/i18n/locales/${locale}.json`, import.meta.url), "utf8"));
  assert.match(messages.paymentNotice, /Bancolombia/);
}
