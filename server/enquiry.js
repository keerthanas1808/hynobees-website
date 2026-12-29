import nodemailer from "nodemailer";
import { normalizeMobile } from "../shared/mobile.js";
import { isValidEmail } from "../shared/email.js";

const RECIPIENT = "hr@hynobees.com";
const DEFAULT_ORIGINS = "https://www.hynobees.com,https://hynobees.com";

// Keep the acknowledgement strictly transactional and fixed-content: the
// submitted address is its only visitor-controlled value. Never reflect
// arbitrary enquiry text or attachments back to an unverified mailbox.
function acknowledgementMail(from, email) {
  return {
    from: { name: "Hynobees", address: from },
    to: email,
    replyTo: RECIPIENT,
    subject: "Thank you for contacting Hynobees",
    text: [
      "Hello,",
      "",
      "Thank you for contacting Hynobees. We have received your enquiry.",
      "Our team will review your requirement and get back to you as soon as possible.",
      "",
      "If you have any additional questions, please reply to this email or contact hr@hynobees.com.",
      "",
      "Best regards,",
      "Hynobees Team",
      "Innovate. Connect. Thrive.",
      "https://www.hynobees.com",
      "",
      "This is an automated acknowledgement. If you did not submit an enquiry, you can disregard this message.",
    ].join("\n"),
    html: `<!doctype html>
<html lang="en"><body style="margin:0;padding:24px 12px;background:#f3f6f9;color:#172538;font-family:Arial,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dfe6ee;border-radius:12px;overflow:hidden;">
<tr><td style="background:#111525;padding:24px 28px;color:#75d9f3;font-size:26px;font-weight:bold;">Hyno<span style="color:#ffbf35;">bees</span>
<div style="color:#ffffff;font-size:12px;font-weight:normal;margin-top:8px;">Innovate. Connect. Thrive.</div></td></tr>
<tr><td style="height:4px;background:#ffbf35;font-size:1px;">&nbsp;</td></tr>
<tr><td style="padding:28px;line-height:1.6;font-size:15px;">
<h1 style="font-size:23px;margin:0 0 16px;color:#172538;">Thank you for contacting Hynobees</h1>
<p>Hello,</p>
<p>Thank you for contacting Hynobees. We have received your enquiry.</p>
<p>Our team will review your requirement and get back to you as soon as possible.</p>
<p>If you have any additional questions, please reply to this email or contact <a style="color:#126681;" href="mailto:hr@hynobees.com">hr@hynobees.com</a>.</p>
<p>Best regards,<br><strong>Hynobees Team</strong><br><a style="color:#126681;" href="https://www.hynobees.com">www.hynobees.com</a></p>
</td></tr>
<tr><td style="background:#eaf1f5;padding:20px 28px;color:#42566c;font-size:12px;line-height:1.6;">This is an automated acknowledgement. If you did not submit an enquiry, you can disregard this message.</td></tr>
</table></body></html>`,
    headers: { "Auto-Submitted": "auto-replied" },
    disableFileAccess: true,
    disableUrlAccess: true,
  };
}


function parseFields(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const fields = {};
  for (const [name, max] of Object.entries({ name: 100, email: 254, company: 150, message: 4000, token: 2048 })) {
    const raw = body[name];
    if (typeof raw !== "string" || raw.length > max) return null;
    fields[name] = raw.trim();
  }
  // Phone is optional. Older cached clients without a selector can still submit a valid international or Indian mobile number.
  const phone = normalizeMobile(body.phone === undefined ? "" : body.phone, body.phoneCountry);
  if (phone === null) return null;
  fields.phone = phone;
  if (!fields.name || !isValidEmail(fields.email) || !fields.message || !fields.token) return null;
  if ([fields.name, fields.email, fields.company].some((s) => /[\x00-\x1f\x7f]/.test(s))) return null;
  return fields;
}

export function createEnquiryHandler({
  env = process.env,
  request = fetch,
  createTransport = nodemailer.createTransport,
  warn = console.warn,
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
        !isValidEmail(from) || ![465, 587].includes(port)) {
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

      // The HR notification has a fixed sender and recipient; its Reply-To is validated.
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
        // The enquiry is already accepted by HR. A failed acknowledgement
        // must not prompt the visitor to resend an already-received enquiry.
        // Await delivery here so the serverless runtime cannot stop it early.
        try {
          const acknowledgement = await transport.sendMail(acknowledgementMail(from, fields.email));
          if (!acknowledgement.accepted?.some((email) => email.toLowerCase() === fields.email.toLowerCase())) {
            warn("Website enquiry acknowledgement was not accepted by SMTP.");
          }
        } catch {
          warn("Website enquiry acknowledgement could not be confirmed.");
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
