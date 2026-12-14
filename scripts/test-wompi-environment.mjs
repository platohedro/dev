import assert from "node:assert/strict";
import { wompiEnvironment } from "../src/lib/wompi.ts";

assert.deepEqual(wompiEnvironment("pub_prod_example"), { mode: "prod", apiUrl: "https://production.wompi.co/v1" });
assert.deepEqual(wompiEnvironment("pub_test_example"), { mode: "test", apiUrl: "https://sandbox.wompi.co/v1" });
for (const key of [undefined, "", "prv_prod_example", "pub_test_", " pub_prod_example"]) {
  assert.equal(wompiEnvironment(key), null);
}
