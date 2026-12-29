/**
 * Validate conventional public email address syntax without pretending to
 * verify mailbox ownership or deliverability.
 */
export function isValidEmail(raw) {
  if (typeof raw !== "string" || raw.length > 254 || /[\x00-\x1f\x7f]/.test(raw)) return false;
  const email = raw.trim();
  const parts = email.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || local.length > 64 || !/^[A-Za-z0-9.!#$%&'*+/=?^_{}|~\x60-]+$/.test(local) ||
      local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  const labels = domain.split(".");
  if (labels.length < 2 || !labels.every((label) => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label))) return false;
  const tld = labels.at(-1);
  return /^(?:[A-Za-z]{2,63}|xn--[A-Za-z0-9-]{2,59})$/i.test(tld);
}
