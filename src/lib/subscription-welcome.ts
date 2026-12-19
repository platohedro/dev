const sender = "creativo@platohedro.org";

export async function sendWelcome(to: string, token: string, transport: typeof fetch = fetch) {
  if (!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(to) || /[\r\n]/.test(to)) throw Error("Invalid welcome recipient");
  const raw = [
    `From: Platohedro <${sender}>`, `To: ${to}`, "Subject: Gracias por suscribirte a Platohedro",
    "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "",
    Buffer.from("¡Gracias por suscribirte a Platohedro! Recibimos tu primer aporte. Tu apoyo sostiene nuestros talleres y procesos creativos.\n\nUn abrazo,\nEl equipo de Platohedro").toString("base64").match(/.{1,76}/g)!.join("\r\n"),
  ].join("\r\n");
  const response = await transport(`https://gmail.googleapis.com/gmail/v1/users/${encodeURIComponent(sender)}/messages/send`, {
    method: "POST", signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: Buffer.from(raw).toString("base64url") }),
  });
  if (!response.ok || !(await response.json()).id) throw Error("Welcome delivery not confirmed");
}
