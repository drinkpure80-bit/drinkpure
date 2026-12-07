import { createApp } from "./app.ts";
import { createSupabaseAuth } from "./auth.ts";
import { loadConfig } from "./config.ts";
import { createDatabase } from "./database.ts";
import { deliverQueuedEmails } from "./email.ts";
import { createApiServer } from "./http.ts";

const config = loadConfig(process.env);
const db = createDatabase(config.databaseUrl, config.ssl, config.databaseCa);
const auth = createSupabaseAuth(config.supabaseUrl, config.supabaseKey);
const app = createApp({ auth, db, key: config.internalKey });

const server = createApiServer(app);
server.listen(config.port, "0.0.0.0", () =>
  console.info(`DrinkPure API listening on port ${config.port}`),
);
if (config.email) {
  const settings = config.email;
  function poll() {
    void deliverQueuedEmails(db, settings).catch(() =>
      console.error("Email queue polling failed."),
    );
  }
  poll();
  setInterval(poll, 30_000).unref();
}
