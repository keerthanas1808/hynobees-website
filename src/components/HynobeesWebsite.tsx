import React, { useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { getCountries, getCountryCallingCode } from "libphonenumber-js/max";
import { normalizeMobile } from "../../shared/mobile.js";
import { isValidEmail } from "../../shared/email.js";

type FormState = {
  name: string;
  email: string;
  phone: string;
  phoneCountry: string;
  company: string;
  message: string;
};

type Service = {
  title: string;
  description: string;
};

type Highlight = {
  title: string;
  description: string;
};

const services: Service[] = [
  {
    title: "QAD All Versions Support",
    description:
      "Reliable support, maintenance, troubleshooting, and optimization across legacy and current QAD environments.",
  },
  {
    title: "QAD AUX",
    description:
      "Implementation support and enhancements for QAD AUX workflows, usability, and operational efficiency.",
  },
  {
    title: "QAD Cloud Adaptive ERP",
    description:
      "Guidance, support, and modernization services for businesses adopting QAD Cloud Adaptive ERP.",
  },
  {
    title: "Automated Solutions",
    description:
      "Process automation solutions that reduce manual work, improve accuracy, and support scalable operations.",
  },
  {
    title: "QXtend Integration Services",
    description:
      "Integration design and support for secure, dependable data exchange across enterprise systems.",
  },
  {
    title: "BI Reports",
    description:
      "Actionable reporting and dashboards that improve visibility, decision-making, and business performance.",
  },
  {
    title: "Kendo UI Development",
    description:
      "Modern and responsive enterprise interfaces built with maintainable Kendo UI-based frontend components.",
  },
  {
    title: "Angular Development",
    description:
      "Professional Angular application development for scalable internal systems and customer-facing solutions.",
  },
  {
    title: "SAP Support Services",
    description:
      "Practical SAP support services to improve reliability, continuity, and alignment with business goals.",
  },
  {
    title: "Cloud & DevOps",
    description:
      "Cloud engineering and DevOps practices that improve deployment quality, resilience, and delivery speed.",
  },
  {
    title: "AWS Services",
    description:
      "AWS architecture, deployment, and support services for secure, scalable, and cost-conscious cloud operations.",
  },
];

const highlights: Highlight[] = [
  {
    title: "Enterprise ERP Expertise",
    description:
      "Support and modernization capabilities across QAD and enterprise business platforms with a strong operational focus.",
  },
  {
    title: "Integration & Automation",
    description:
      "Connected systems, streamlined workflows, and automation-led delivery that reduce complexity across teams.",
  },
  {
    title: "Cloud, AWS & DevOps",
    description:
      "Scalable cloud delivery and modern infrastructure practices built for performance, continuity, and growth.",
  },
];

const capabilities: string[] = [
  "Functional and technical support across QAD and SAP ecosystems",
  "Integration services using QXtend and enterprise data workflows",
  "Business applications with Angular and Kendo UI",
  "BI reporting, analytics, and operational visibility",
  "Cloud engineering, AWS services, and DevOps delivery",
  "Automation-led solutions that reduce repetitive effort",
];

const differentiators: string[] = [
  "Business-aligned technical delivery",
  "Strong support for enterprise platforms",
  "Scalable cloud and DevOps capabilities",
  "Clean, maintainable engineering standards",
];

const quickFacts: Array<{ title: string; detail: string }> = [
  { title: "QAD & SAP", detail: "Enterprise support expertise" },
  { title: "Cloud & AWS", detail: "Scalable infrastructure delivery" },
  { title: "Apps & BI", detail: "Insights, UX, and automation" },
];

const initialForm: FormState = {
  name: "",
  email: "",
  phone: "",
  phoneCountry: "IN",
  company: "",
  message: "",
};

const enquirySiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim();
const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
const phoneCountries = getCountries()
  .map((code) => ({ code, name: countryNames.of(code) || code, dial: "+" + getCountryCallingCode(code) }))
  .sort((a, b) => a.name.localeCompare(b.name));

export default function HynobeesWebsite() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [emailTouched, setEmailTouched] = useState(false);
  const emailError = (emailTouched || form.email.length > 0) && !isValidEmail(form.email);
  const phoneError = normalizeMobile(form.phone, form.phoneCountry) === null;

  const [token, setToken] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const verification = useRef<TurnstileInstance>(null);
  const submitInFlight = useRef(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailTouched(true);
    const phone = normalizeMobile(form.phone, form.phoneCountry);
    if (!isValidEmail(form.email) || phone === null) {
      setNotice(null);
      return;
    }
    if (!token || !enquirySiteKey || submitInFlight.current) return;
    submitInFlight.current = true;
    setIsSending(true);
    setNotice(null);
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, email: form.email.trim(), phone, token }),
        signal: AbortSignal.timeout(30000),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        setNotice({ kind: "error", text: "Your enquiry could not be confirmed. Please try again or email hr@hynobees.com." });
        return;
      }
      setForm(initialForm);
      setEmailTouched(false);
      setNotice({ kind: "success", text: "Thank you! Your enquiry has been sent. Our team will contact you soon." });
    } catch {
      setNotice({ kind: "error", text: "Your enquiry could not be confirmed. Please try again or email hr@hynobees.com." });
    } finally {
      setToken("");
      verification.current?.reset();
      submitInFlight.current = false;
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-30 w-30 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/5">
              <img
                src="/HynobeesLogo.jpeg"
                alt="Hynobees logo"
                className="h-full w-full object-contain scale-140"
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Hynobees</h1>
              <p className="text-sm text-slate-300">
                IT Services &amp; Enterprise Solutions
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 md:flex">
            <a className="text-sm text-slate-300 transition hover:text-white" href="#about">
              About
            </a>
            <a className="text-sm text-slate-300 transition hover:text-white" href="#services">
              Services
            </a>
            <a className="text-sm text-slate-300 transition hover:text-white" href="#contact">
              Contact
            </a>
          </nav>

          <a
            href="#contact"
            className="rounded-2xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/20"
          >
            Get in Touch
          </a>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.16),transparent_28%),radial-gradient(circle_at_left,rgba(59,130,246,0.12),transparent_24%)]" />

          <div className="relative mx-auto grid max-w-7xl gap-14 px-6 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-28">
            <div className="max-w-3xl">
              <div className="mb-6 flex items-center gap-4">
                <div className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-cyan-200">
                  Enterprise Technology Services
                </div>
              </div>

              <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.1]">
                Reliable ERP, cloud, and application services for modern businesses.
              </h2>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
                Hynobees delivers specialized IT services across QAD, SAP, integrations,
                analytics, cloud platforms, and modern application development. We help
                organizations improve stability, speed, and operational efficiency.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#services"
                  className="rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.02]"
                >
                  View Services
                </a>
                <a
                  href="#contact"
                  className="rounded-2xl border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/5"
                >
                  Request Consultation
                </a>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {quickFacts.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur"
                  >
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-3xl border border-white/10 bg-white/5 p-7 shadow-2xl shadow-cyan-950/20 backdrop-blur"
                >
                  <div className="mb-4 h-1.5 w-14 rounded-full bg-cyan-400" />
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
                About Hynobees
              </p>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Professional technology support built around business outcomes.
              </h3>
              <p className="mt-5 text-base leading-8 text-slate-300">
                Hynobees supports organizations with dependable enterprise services that
                strengthen business systems, simplify operations, and enable continuous
                improvement. Our focus is on practical delivery, long-term value, and
                solutions that fit real-world business environments.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {capabilities.map((point) => (
                <div key={point} className="rounded-3xl border border-white/10 bg-slate-900 p-5">
                  <div className="mb-3 text-cyan-300">•</div>
                  <p className="text-sm leading-7 text-slate-200">{point}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="border-y border-white/10 bg-white/5">
          <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Service Portfolio
              </p>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Comprehensive enterprise IT services.
              </h3>
              <p className="mt-4 text-base leading-8 text-slate-300">
                We provide focused support, development, and cloud services across
                enterprise applications and digital platforms.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {services.map((service, index) => (
                <div
                  key={service.title}
                  className="group rounded-3xl border border-white/10 bg-slate-950 p-7 transition hover:-translate-y-1 hover:border-cyan-400/40"
                >
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">
                    <span className="text-sm font-bold">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h4 className="text-lg font-semibold text-white">{service.title}</h4>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="rounded-[2rem] border border-white/10 bg-slate-900 p-8 lg:p-12">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  Why Choose Us
                </p>
                <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                  A dependable partner for enterprise transformation.
                </h3>
                <p className="mt-4 text-base leading-8 text-slate-300">
                  We combine platform expertise, modern engineering practices, and
                  business-aware execution to help clients move faster with confidence.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {differentiators.map((item) => (
                  <div key={item} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <p className="text-sm font-medium leading-7 text-slate-200">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="rounded-[2rem] border border-cyan-400/20 bg-gradient-to-br from-cyan-400/10 to-blue-500/10 p-8 shadow-2xl shadow-cyan-950/20 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  Contact Us
                </p>
                <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Let us discuss your business requirements.
                </h3>
                <p className="mt-4 max-w-2xl text-base leading-8 text-slate-200">
                  Whether you need enterprise application support, custom development,
                  cloud services, or integration expertise, Hynobees is ready to help.
                </p>

                <div className="mt-8 rounded-3xl border border-white/10 bg-slate-950/70 p-6">
                  <p className="text-sm text-slate-400">Email</p>
                  <p className="mt-1 text-lg font-medium">hr@hynobees.com</p>
                  <p className="mt-5 text-sm text-slate-400">Website</p>
                  <p className="mt-1 text-lg font-medium">www.hynobees.com</p>
                  <p className="mt-5 text-sm text-slate-400">Core Services</p>
                  <p className="mt-1 text-sm leading-7 text-slate-300">
                    QAD, SAP, QXtend, BI Reports, Angular, Kendo UI, AWS, Cloud &amp; DevOps
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-cyan-400/20 bg-slate-950/80 p-6"
              >
                <h4 className="text-xl font-semibold text-white">Send an enquiry</h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Share your requirement with our team directly. We will respond to the contact details you provide.
                </p>

                <div className="mt-5 grid gap-4">
                  <input
                    type="text"
                    name="name"
                    maxLength={100}
                    disabled={isSending}
                    placeholder="Your name"
                    value={form.name}
                    onChange={handleChange}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                    required
                  />
                  <div className="grid min-w-0 gap-1.5">
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      aria-label="Your email address"
                      aria-invalid={emailError}
                      aria-describedby={emailError ? "enquiry-email-error" : undefined}
                      maxLength={254}
                      disabled={isSending}
                      placeholder="Your email address"
                      value={form.email}
                      onChange={handleChange}
                      onBlur={() => setEmailTouched(true)}
                      onInvalid={() => setEmailTouched(true)}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 ${emailError ? "border-red-500 bg-red-500/10 focus:border-red-400 focus:ring-1 focus:ring-red-500" : "border-white/10 bg-white/5 focus:border-cyan-400/50"}`}
                      required
                    />
                    {emailError && (
                      <p id="enquiry-email-error" className="text-xs text-red-300" aria-live="polite">
                        {form.email.trim() ? "Please enter a valid email address (e.g. name@example.com)." : "Email address is required."}
                      </p>
                    )}
                  </div>
                  <div className="grid min-w-0 gap-2">
                    <label htmlFor="enquiry-phone" className="text-sm text-slate-300">
                      Mobile number (optional)
                    </label>
                    <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
                      <select
                        name="phoneCountry"
                        aria-label="Country calling code"
                        aria-invalid={phoneError}
                        aria-describedby={phoneError ? "enquiry-phone-error" : undefined}
                        autoComplete="country"
                        disabled={isSending}
                        value={form.phoneCountry}
                        onChange={handleChange}
                        className={`min-w-0 w-full rounded-2xl border bg-slate-900 px-3 py-3 text-sm text-white outline-none ${phoneError ? "border-red-500 focus:border-red-400 focus:ring-1 focus:ring-red-500" : "border-white/10 focus:border-cyan-400/50"}`}
                      >
                        {phoneCountries.map((country) => (
                          <option key={country.code} value={country.code}>
                            {country.name} ({country.dial})
                          </option>
                        ))}
                      </select>
                      <input
                        id="enquiry-phone"
                        type="tel"
                        name="phone"
                        aria-invalid={phoneError}
                        aria-describedby={phoneError ? "enquiry-phone-error" : undefined}
                        autoComplete="tel-national"
                        inputMode="tel"
                        maxLength={32}
                        disabled={isSending}
                        placeholder="Mobile number"
                        value={form.phone}
                        onChange={handleChange}
                        className={`min-w-0 w-full rounded-2xl border px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 ${phoneError ? "border-red-500 bg-red-500/10 focus:border-red-400 focus:ring-1 focus:ring-red-500" : "border-white/10 bg-white/5 focus:border-cyan-400/50"}`}
                      />
                    </div>
                    {phoneError && (
                      <p id="enquiry-phone-error" className="text-xs text-red-300" aria-live="polite">
                        Please enter a valid mobile number for the selected country, or leave it blank.
                      </p>
                    )}
                  </div>
                  <input
                    type="text"
                    name="company"
                    maxLength={150}
                    disabled={isSending}
                    placeholder="Company name"
                    value={form.company}
                    onChange={handleChange}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                  />
                  <textarea
                    name="message"
                    maxLength={4000}
                    disabled={isSending}
                    placeholder="Tell us about your requirement"
                    value={form.message}
                    onChange={handleChange}
                    rows={5}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                    required
                  />

                  <p className="text-xs leading-5 text-slate-400">
                    Your details will be used to respond to your enquiry. Please do not include passwords or other confidential information.
                  </p>
                  {enquirySiteKey ? (
                    <Turnstile
                      ref={verification}
                      siteKey={enquirySiteKey}
                      options={{ theme: "dark", size: "flexible", action: "enquiry" }}
                      onSuccess={setToken}
                      onExpire={() => setToken("")}
                      onError={() => setToken("")}
                    />
                  ) : (
                    <p role="status" className="text-sm text-slate-400">
                      Online enquiries are temporarily unavailable. Please contact hr@hynobees.com.
                    </p>
                  )}
                  {notice && (
                    <p role={notice.kind === "error" ? "alert" : "status"} className={notice.kind === "error" ? "text-sm text-red-300" : "text-sm text-emerald-300"}>
                      {notice.text}
                    </p>
                  )}
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="submit"
                      disabled={isSending || !token || !enquirySiteKey}
                      className="rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition enabled:hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSending ? "Sending…" : "Send Enquiry"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-6 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center text-sm text-slate-400 md:flex-row md:text-left">
          <p>© {new Date().getFullYear()} Hynobees. All rights reserved.</p>
          <p>Enterprise IT Services • QAD • SAP • Cloud • DevOps • AWS</p>
        </div>
      </footer>
    </div>
  );
}