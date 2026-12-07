export function loadConfig(env: NodeJS.ProcessEnv) {
  const required = (name: string) => {
    const value = env[name]?.trim();
    if (!value) throw new Error(`Set ${name} before starting the API.`);
    return value;
  };
  const internalKey = required("DRINKPURE_INTERNAL_API_KEY");
  if (internalKey.length < 32)
    throw new Error("DRINKPURE_INTERNAL_API_KEY must be at least 32 characters.");
  const resendKey = env["RESEND_API_KEY"]?.trim();
  const port = Number(env["PORT"] || 8081);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT.");
  const ssl = env["DATABASE_SSL"]?.trim() !== "false";
  if (!ssl && env["NODE_ENV"] === "production")
    throw new Error("Database TLS is required in production.");
  const siteUrl = new URL(env["DRINKPURE_SITE_URL"]?.trim() || (env["NODE_ENV"] === "production" ? required("DRINKPURE_SITE_URL") : "http://127.0.0.1:8080"));
  if (env["NODE_ENV"] === "production" && siteUrl.protocol !== "https:") throw new Error("DRINKPURE_SITE_URL must use HTTPS in production.");
  return {
    siteUrl: siteUrl.origin,
    port,
    internalKey,
    databaseUrl: required("DATABASE_URL"),
    ssl,
    databaseCa: env["DATABASE_CA_CERT"]?.replaceAll("\\n", "\n"),
    supabaseUrl: required("SUPABASE_URL"),
    supabaseKey: required("SUPABASE_PUBLISHABLE_KEY"),
    email: resendKey
      ? {
          key: resendKey,
          from: required("RESEND_FROM_EMAIL"),
          to: required("QUOTE_NOTIFICATION_EMAIL"),
        }
      : null,
  };
}
