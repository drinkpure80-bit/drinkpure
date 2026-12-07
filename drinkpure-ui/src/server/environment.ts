export function getApiEnvironment() {
  const url = process.env["DRINKPURE_API_URL"];
  const internalKey = process.env["DRINKPURE_INTERNAL_API_KEY"];
  return url && internalKey && internalKey.length >= 32 ? { url, internalKey } : null;
}

export function getSessionSecret() {
  const secret = process.env["DRINKPURE_SESSION_SECRET"];
  return secret && secret.length >= 32 ? secret : null;
}
