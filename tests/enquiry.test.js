import { test } from "node:test";
import assert from "node:assert/strict";
import { createEnquiryHandler } from "../server/enquiry.js";

const config = {
  TURNSTILE_SECRET_KEY: "test-only-placeholder",
  ENQUIRY_SMTP_HOST: "smtp.example.invalid",
  ENQUIRY_SMTP_PORT: "465",
  ENQUIRY_SMTP_USER: "sender@example.invalid",
  ENQUIRY_SMTP_PASSWORD: "test-only-placeholder",
};
const validBody = { name: "Test Visitor", email: "visitor@example.invalid", company: "Test Company", message: "Synthetic enquiry", token: "test-token" };

async function run({ body = validBody, method = "POST", origin = "https://www.hynobees.com", contentType = "application/json", env = config, claim = { success: true, hostname: "www.hynobees.com", action: "enquiry" }, fail = false, accepted = ["hr@hynobees.com"] } = {}) {
  let response;
  let mail;
  let options;
  let verified = false;
  const handler = createEnquiryHandler({
    env,
    request: async (url, props) => {
      assert.equal(url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
      assert.equal(props.body.get("response"), "test-token");
      verified = true;
      return { ok: true, json: async () => claim };
    },
    createTransport: (smtp) => {
      options = smtp;
      return { sendMail: async (value) => {
        mail = value;
        if (fail) throw new Error("secret must not be leaked");
        return { accepted };
      }, close() {} };
    },
  });
  const res = {
    setHeader() {},
    status(code) { response = { code }; return this; },
    json(payload) { response.payload = payload; return this; },
  };
  await handler({ method, headers: { origin, "content-type": contentType }, body }, res);
  return { ...response, mail, options, verified };
}
test("valid submission uses fixed recipient and visitor reply-to, confirms after SMTP acceptance", async () => {
  const result = await run({ body: { ...validBody, to: "wrong@example.invalid", from: "wrong@example.invalid" } });
  assert.equal(result.code, 200);
  assert.deepEqual(result.payload, { ok: true });
  assert.equal(result.mail.to, "hr@hynobees.com");
  assert.equal(result.mail.replyTo, validBody.email);
  assert.ok(result.mail.text.includes(validBody.message));
  assert.equal(result.options.secure, true);
  assert.equal(result.options.tls.rejectUnauthorized, true);
});
test("port 587 requires STARTTLS", async () => {
  const result = await run({ env: { ...config, ENQUIRY_SMTP_PORT: "587" } });
  assert.equal(result.code, 200);
  assert.equal(result.options.secure, false);
  assert.equal(result.options.requireTLS, true);
});
test("rejects missing configuration before email", async () => {
  const r = await run({ env: {} });
  assert.equal(r.code, 503);
  assert.equal(r.mail, undefined);
  assert.equal(r.verified, false);
});
test("rejects other methods and origins", async () => {
  assert.equal((await run({ method: "GET" })).code, 405);
  assert.equal((await run({ origin: "https://example.invalid" })).code, 403);
  assert.equal((await run({ contentType: "text/plain" })).code, 415);
});
test("rejects empty, invalid, oversized fields and header injection", async () => {
  for (const patch of [{ email: "invalid" }, { email: "a@example.invalid\r\nBCC: evil@example.invalid" }, { token: "" }, { message: "" }, { message: "a".repeat(4001) }, { name: "a\nb" }]) {
    const r = await run({ body: { ...validBody, ...patch } });
    assert.equal(r.code, 400);
    assert.equal(r.mail, undefined);
  }
});
test("rejects bad challenge, wrong hostname, or action", async () => {
  for (const claim of [{ success: false }, { success: true, hostname: "other.example.invalid", action: "enquiry" }, { success: true, hostname: "www.hynobees.com", action: "other" }]) {
    const r = await run({ claim });
    assert.equal(r.code, 403);
    assert.equal(r.mail, undefined);
  }
});
test("does not claim success after SMTP failure or rejection", async () => {
  for (const r of [await run({ fail: true }), await run({ accepted: [] })]) {
    assert.equal(r.code, 502);
    assert.deepEqual(r.payload, { ok: false });
  }
});

test("mobile validates national/international formats and includes normalized E.164 in the HR email", async () => {
  for (const [phone, phoneCountry, expected] of [
    ["81234 56789", "IN", "+918123456789"],
    ["+91 81234-56789", "IN", "+918123456789"],
    ["07400 123456", "GB", "+447400123456"],
    ["2025550123", "US", "+12025550123"],
    ["+44 7400 123456", undefined, "+447400123456"],
  ]) {
    const r = await run({ body: { ...validBody, phone, phoneCountry } });
    assert.equal(r.code, 200);
    assert.ok(r.mail.text.includes("Phone: " + expected));
  }
});
test("missing or blank phone remains valid regardless of country selector", async () => {
  for (const body of [validBody, { ...validBody, phone: " ", phoneCountry: "ZZ" }]) {
    const r = await run({ body });
    assert.equal(r.code, 200);
    assert.ok(r.mail.text.includes("Phone: (not provided)"));
  }
});
test("rejects invalid, fixed-line-only, toll-free, mismatched country and injected phone values before sending", async () => {
  for (const [phone, phoneCountry] of [
    ["123", "IN"], ["0000000000", "IN"], ["044 23456789", "IN"], ["020 7946 0018", "GB"],
    ["0800 111 1111", "GB"], ["+44 7400 123456", "IN"], ["8123456789", "ZZ"],
    ["1234567\r\nHeader: injected", "IN"], ["ABC1234567", "IN"], [" ".repeat(33), "IN"],
    [null, "IN"], [1234567890, "IN"],
  ]) {
    const r = await run({ body: { ...validBody, phone, phoneCountry } });
    assert.equal(r.code, 400, String(phone));
    assert.equal(r.mail, undefined);
  }
});

test("email accepts conventional addresses, including plus addressing and subdomains", async () => {
  for (const email of ["visitor+demo@example.invalid", "Visitor.Name@mail.example.invalid"]) {
    const r = await run({ body: { ...validBody, email } });
    assert.equal(r.code, 200);
    assert.equal(r.mail.replyTo, email);
  }
});
test("email rejects missing, malformed, dot errors and invalid domains before sending", async () => {
  for (const email of ["", "name@", "name@example", "name@@example.invalid", "name..last@example.invalid", ".name@example.invalid", "name.@example.invalid", "name@example..invalid", "name@-example.invalid", "name@example_.invalid", "name@example.123", "name name@example.invalid"]) {
    const r = await run({ body: { ...validBody, email } });
    assert.equal(r.code, 400, email);
    assert.equal(r.mail, undefined);
  }
});
