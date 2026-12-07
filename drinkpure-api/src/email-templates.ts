export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}

export function renderEmail(subject: string, lines: string[], link?: { label: string; url: string }): EmailContent {
  return {
    subject,
    text: [...lines, ...(link ? [`${link.label}: ${link.url}`] : [])].join("\n\n"),
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(subject)}</title></head>
      <body style="margin:0;background:#eef5f8;color:#17354a;font-family:Arial,sans-serif">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px">
          <tr><td style="padding:32px"><p style="font-weight:bold;color:#176789">DrinkPure</p>
          <h1 style="font-size:26px;margin:16px 0">${escapeHtml(subject)}</h1>
          ${lines.map((line) => `<p style="line-height:1.55;margin:0 0 12px">${escapeHtml(line).replaceAll("\n", "<br>")}</p>`).join("")}
          ${link ? `<p style="margin-top:24px"><a href="${escapeHtml(link.url)}" style="background:#155d7c;color:#fff;padding:12px 18px;display:inline-block;border-radius:8px;text-decoration:none">${escapeHtml(link.label)}</a></p>` : ""}
        </td></tr></table></td></tr></table>
      </body></html>`,
  };
}

export type AccountEmailKind = "welcome" | "company-access" | "quote-receipt";

export function renderAccountEmail(kind: AccountEmailKind, siteUrl: string, company?: string | null) {
  const link = { label: "Open your account", url: new URL("/account", siteUrl).href };
  if (kind === "welcome") {
    return renderEmail("Welcome to DrinkPure", ["Your account is ready. Request access to your company to see its orders, deliveries, and bills."], link);
  }
  if (kind === "company-access") {
    return renderEmail("Your company access is ready", [`You can now view DrinkPure records for ${company ?? "your company"}.`], link);
  }
  return renderEmail("We received your DrinkPure quote request", ["Our corporate sales desk will review your request and get back to you."], link);
}
