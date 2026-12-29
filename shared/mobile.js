import { isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js/max";

/**
 * Empty input is optional. Valid mobile numbers are returned in E.164 format.
 * Where number plans do not distinguish mobile from fixed lines, accept the
 * library's FIXED_LINE_OR_MOBILE classification, but reject definite landlines.
 */
export function normalizeMobile(raw, country) {
  if (typeof raw !== "string" || raw.length > 32 || /[\x00-\x1f\x7f]/.test(raw)) return null;
  const phone = raw.trim();
  if (!phone) return "";
  if (!/^\+?[0-9() .-]+$/.test(phone)) return null;
  const hasCountry = country !== undefined;
  if (hasCountry && (typeof country !== "string" || !isSupportedCountry(country))) return null;
  const defaultCountry = hasCountry ? country : phone.startsWith("+") ? undefined : "IN";
  const parsed = parsePhoneNumberFromString(phone, { defaultCountry, extract: false });
  if (!parsed || !parsed.isValid() || (hasCountry && parsed.country !== country)) return null;
  const type = parsed.getType();
  if (type !== "MOBILE" && type !== "FIXED_LINE_OR_MOBILE") return null;
  return parsed.number;
}
