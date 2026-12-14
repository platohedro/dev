export function wompiEnvironment(publicKey: string | undefined) {
  const match = /^pub_(test|prod)_\S+$/.exec(publicKey ?? "");
  if (!match) return null;
  const mode = match[1];
  return {
    mode,
    apiUrl: mode === "prod" ? "https://production.wompi.co/v1" : "https://sandbox.wompi.co/v1",
  };
}
