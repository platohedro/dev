import assert from "node:assert/strict";
import { sendWelcome } from "../src/lib/subscription-welcome.ts";
let message;
await sendWelcome("persona@example.org", "test", async (url, options) => {
  assert.equal(String(url), "https://gmail.googleapis.com/gmail/v1/users/creativo%40platohedro.org/messages/send");
  message = Buffer.from(JSON.parse(options.body).raw, "base64url").toString();
  return Response.json({ id: "test" });
});
assert.match(message, /From: Platohedro <creativo@platohedro.org>/);
assert.match(message, /To: persona@example.org/);
assert.match(message, /Gracias por suscribirte/);
await assert.rejects(sendWelcome("one@example.org,other@example.org", "test"));
await assert.rejects(sendWelcome("one@example.org\r\nBcc: other@example.org", "test"));
console.log("Welcome message OK");
