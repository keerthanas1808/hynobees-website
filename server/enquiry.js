import nodemailer from "nodemailer";

const RECIPIENT = "hr@hynobees.com";
const EMAIL = /^[^\s@<>(),;:\\"\[\]]+@[^\s@<>(),;:\\"\[\]]+\.[^\s@<>(),;:\\"\[\]]+$/;
const DEFAULT_ORIGINS = "https://www.hynobees.com,https://hynobees.com";

function parseFields(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const fields = {};
  for (const [name, max] of Object.entries({ name: 100, email: 254, company: 150, message: 4000, token: 2048 })) {
    const raw = body[name];
    if (typeof raw !== "string" || raw.length > max) return null;
    fields[name] = raw.trim();
  }
  // Allow older clients to omit the optional phone field.
  const rawPhone = body.phone === undefined ? "" : body.phone;
  if (typeof rawPhone !== "string" || rawPhone.length > 32 || /[\x00-\x1f\x7f]/.test(rawPhone)) return null;
  fields.phone = rawPhone.trim();
  if (fields.phone && (!/^\+?[0-9() .-]+$/.test(fields.phone) || !/^\d{7,15}$/.test(fields.phone.replace(/\D/g, "")))) return null;
  if (!fields.name || !EMAIL.test(fields.email) || !fields.message || !fields.token) return null;
  if ([fields.name, fields.email, fields.company].some((s) => /[\x00-\x1f\x7f]/.test(s))) return null;
  return fields;
}

export function createEnquiryHandler({
  env = process.env,
  request = fetch,
  createTransport = nodemailer.createTransport,
} = {}) {
  return async function enquiry(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ ok: false });
    }
    const allowed = (env.ENQUIRY_ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(",").map((s) => s.trim());
    const origin = req.headers.origin;
    if (!origin || !allowed.includes(origin)) return res.status(403).json({ ok: false });
    if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")) return res.status(415).json({ ok: false });

    let fields;
    try {
      if (Number(req.headers["content-length"] || 0) > 32000) return res.status(413).json({ ok: false });
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (Buffer.byteLength(JSON.stringify(body) || "") > 32000) return res.status(413).json({ ok: false });
      fields = parseFields(body);
    } catch {
      return res.status(400).json({ ok: false });
    }
    if (!fields) return res.status(400).json({ ok: false });

    const port = Number(env.ENQUIRY_SMTP_PORT || 465);
    const user = env.ENQUIRY_SMTP_USER;
    const from = env.ENQUIRY_SMTP_FROM || user;
    if (!env.TURNSTILE_SECRET_KEY || !env.ENQUIRY_SMTP_HOST || !user || !env.ENQUIRY_SMTP_PASSWORD ||
        !EMAIL.test(from || "") || ![465, 587].includes(port)) {
      return res.status(503).json({ ok: false });
    }

    try {
      // Verification is mandatory, server-side, and tied to this website and form action.
      const verification = await request("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: fields.token }),
        signal: AbortSignal.timeout(7000),
      });
      if (!verification.ok) return res.status(503).json({ ok: false });
      const claim = await verification.json();
      if (claim.success !== true || claim.action !== "enquiry" || claim.hostname !== new URL(origin).hostname) {
        return res.status(403).json({ ok: false });
      }

      // Visitor data cannot control the recipient or sender. Reply-To is validated.
      const transport = createTransport({
        host: env.ENQUIRY_SMTP_HOST,
        port,
        secure: port === 465,
        requireTLS: port === 587,
        auth: { user, pass: env.ENQUIRY_SMTP_PASSWORD },
        tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 12000,
      });
      try {
        const info = await transport.sendMail({
          from: { name: "Hynobees Website", address: from },
          to: RECIPIENT,
          replyTo: fields.email,
          subject: "New website enquiry",
          text: [
            "New enquiry from hynobees.com",
            "",
            "Name: " + fields.name,
            "Email: " + fields.email,
            "Phone: " + (fields.phone || "(not provided)"),
            "Company: " + (fields.company || "(not provided)"),
            "",
            "Message:",
            fields.message,
          ].join("\n"),
          disableFileAccess: true,
          disableUrlAccess: true,
        });
        if (!info.accepted?.some((email) => email.toLowerCase() === RECIPIENT)) {
          return res.status(502).json({ ok: false });
        }
        return res.status(200).json({ ok: true });
      } finally {
        transport.close();
      }
    } catch {
      // Do not expose SMTP errors, secrets, tokens or personal enquiry details in responses/logs.
      return res.status(502).json({ ok: false });
    }
  };
}
