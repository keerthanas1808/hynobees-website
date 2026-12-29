import React, { useEffect, useRef, useState } from "react";
import "./HynobeesWebsite.css";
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

const serviceGroups = [
  { title: "ERP & enterprise systems", image: "/images/hynobees-erp.webp", alt: "Illustrative industrial engineer using a tablet on a modern manufacturing floor", items: [services[0], services[1], services[2], services[8]] },
  { title: "Digital, data & integration", image: "/images/hynobees-apps.webp", alt: "Illustrative technology specialists working with analytics and software", items: [services[3], services[4], services[5], services[6], services[7]] },
  { title: "Cloud & infrastructure", image: "/images/hynobees-cloud.webp", alt: "Illustrative data center with modern server racks and an infrastructure engineer", items: [services[9], services[10]] },
];

const navigation = [
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Why Hynobees", href: "#why" },
  { label: "Contact", href: "#contact" },
];

const EMPLOYEE_PORTAL_URL = "https://portal.hynobees.com";
const employeePortalEnabled = import.meta.env.VITE_EMPLOYEE_PORTAL_ENABLED === "true";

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
  const [menuOpen, setMenuOpen] = useState(false);
  const siteRef = useRef<HTMLDivElement>(null);
  const [compactChallenge, setCompactChallenge] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 500px)").matches);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 500px)");
    const update = () => setCompactChallenge(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("hs-entered");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    siteRef.current?.querySelectorAll(".hs-reveal").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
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

  const employeeLink = employeePortalEnabled ? (
    <a className="hs-button hs-button-outline hs-employee" href={EMPLOYEE_PORTAL_URL}>Employee Login</a>
  ) : (
    <button className="hs-button hs-button-outline hs-employee" type="button" disabled title="Employee portal is not yet available">Employee Login</button>
  );

  return (
    <div className="hynobees-site" ref={siteRef}>
      <a className="hs-skip" href="#main-content">Skip to content</a>
      <header className="hs-header">
        <div className="hs-container hs-header-inner">
          <a className="hs-brand" href="#home" aria-label="Hynobees home" onClick={() => setMenuOpen(false)}>
            <img src="/HynobeesLogo.jpeg" alt="Hynobees — Innovate. Connect. Thrive." width={1536} height={1024} />
          </a>
          <nav aria-label="Primary navigation" className="hs-desktop-nav">
            {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
          </nav>
          <div className="hs-desktop-actions">
            {employeeLink}
            <a className="hs-button hs-button-primary" href="#contact">Get in touch <span aria-hidden="true">↗</span></a>
          </div>
          <button
            type="button"
            className="hs-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="hs-mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={menuOpen ? "hs-menu-icon is-open" : "hs-menu-icon"} aria-hidden="true"><i /><i /><i /></span>
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
        <nav
          id="hs-mobile-nav"
          aria-label="Mobile navigation"
          className="hs-mobile-nav"
          hidden={!menuOpen}
          onKeyDown={(event) => { if (event.key === "Escape") setMenuOpen(false); }}
        >
          <div className="hs-container hs-mobile-nav-inner">
            {navigation.map((item) => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
            <div className="hs-mobile-actions">
              {employeeLink}
              <a className="hs-button hs-button-primary" href="#contact" onClick={() => setMenuOpen(false)}>Get in touch <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </nav>
      </header>

      <main id="main-content">
        <section id="home" className="hs-hero">
          <div className="hs-hero-glow" aria-hidden="true" />
          <div className="hs-container hs-hero-grid">
            <div className="hs-hero-copy">
              <p className="hs-kicker hs-kicker-light"><span /> ERP · CLOUD · DIGITAL SOLUTIONS</p>
              <h1>Technology that moves <span>your business forward.</span></h1>
              <p className="hs-hero-description">Reliable ERP, cloud and application services for modern businesses. Hynobees delivers specialized IT expertise across QAD, SAP, integration, analytics and modern development.</p>
              <div className="hs-hero-actions">
                <a className="hs-button hs-button-primary hs-button-large" href="#services">Explore our services <span aria-hidden="true">↗</span></a>
                <a className="hs-button hs-button-outline hs-button-large" href="#contact">Request consultation</a>
              </div>
            </div>
            <div className="hs-hero-image">
              <img src="/images/hynobees-hero.webp" alt="Illustrative technology team collaborating around enterprise software dashboards" width={1280} height={801} fetchPriority="high" decoding="async" />
              <span className="hs-image-corner" aria-hidden="true" />
            </div>
          </div>
          <div className="hs-container hs-quick-grid">
            {quickFacts.map((fact) => (
              <div className="hs-quick-item" key={fact.title}>
                <span className="hs-quick-marker" aria-hidden="true" />
                <div><strong>{fact.title}</strong><p>{fact.detail}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="hs-about hs-section">
          <div className="hs-container">
            <div className="hs-about-grid hs-reveal">
              <div>
                <p className="hs-kicker"><span /> ABOUT HYNOBEES</p>
                <h2 className="hs-heading">Professional technology support built around business outcomes.</h2>
              </div>
              <div className="hs-about-content">
                <p>Hynobees supports organizations with dependable enterprise services that strengthen business systems, simplify operations and enable continuous improvement.</p>
                <p>Our focus is practical delivery, long-term value and solutions that fit real-world business environments.</p>
                <ul className="hs-check-list">
                  {capabilities.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}
                </ul>
              </div>
            </div>
            <div className="hs-highlight-grid hs-reveal">
              {highlights.map((item) => (
                <article key={item.title} className="hs-highlight">
                  <span className="hs-accent-line" aria-hidden="true" />
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="hs-services hs-section">
          <div className="hs-container">
            <div className="hs-section-intro hs-reveal">
              <div>
                <p className="hs-kicker"><span /> OUR SERVICES</p>
                <h2 className="hs-heading">Expertise across the enterprise.</h2>
              </div>
              <p>Focused support, development and cloud services across enterprise applications and digital platforms.</p>
            </div>
            <div className="hs-service-grid">
              {serviceGroups.map((group) => (
                <article className="hs-service-card hs-reveal" key={group.title}>
                  <div className="hs-service-image">
                    <img src={group.image} alt={group.alt} width={960} height={640} loading="lazy" decoding="async" />
                  </div>
                  <div className="hs-service-body">
                    <h3>{group.title}</h3>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item.title}>
                          <h4>{item.title}</h4>
                          <p>{item.description}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
            <div className="hs-service-cta hs-reveal">
              <p>Have a specific business or technology requirement?</p>
              <a className="hs-button hs-button-dark" href="#contact">Discuss your project <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </section>

        <section id="why" className="hs-why hs-section">
          <div className="hs-why-glow" aria-hidden="true" />
          <div className="hs-container hs-why-grid hs-reveal">
            <div>
              <p className="hs-kicker hs-kicker-light"><span /> WHY HYNOBEES</p>
              <h2>A dependable partner for enterprise transformation.</h2>
              <p>We combine platform expertise, modern engineering practices and business-aware execution to help clients move faster with confidence.</p>
            </div>
            <div className="hs-differentiators">
              {differentiators.map((item) => (
                <div className="hs-differentiator" key={item}><span aria-hidden="true">✓</span><p>{item}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="hs-contact hs-section">
          <div className="hs-container hs-contact-grid">
            <div className="hs-contact-copy hs-reveal">
              <p className="hs-kicker"><span /> CONTACT US</p>
              <h2 className="hs-heading">Let's discuss your next project.</h2>
              <p>Whether you need enterprise application support, custom development, cloud services or integration expertise, Hynobees is ready to help.</p>
              <div className="hs-contact-details">
                <div><span>Email</span><strong>hr@hynobees.com</strong></div>
                <div><span>Website</span><strong>www.hynobees.com</strong></div>
                <div><span>Core services</span><p>QAD, SAP, QXtend, BI Reports, Angular, Kendo UI, AWS, Cloud &amp; DevOps</p></div>
              </div>
            </div>
            <div className="hs-form-wrap hs-reveal">
              <form
                onSubmit={handleSubmit}
                className="hs-enquiry-form rounded-3xl border border-white/10 bg-slate-950/80 p-6 sm:p-8"
              >
                <h4 className="text-2xl font-semibold tracking-tight text-white">Send an enquiry</h4>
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
                      options={{ theme: "dark", size: compactChallenge ? "compact" : "flexible", action: "enquiry" }}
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
                      className="hs-form-submit rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition enabled:hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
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

      <footer className="hs-footer">
        <div className="hs-container hs-footer-main">
          <a className="hs-brand" href="#home" aria-label="Hynobees home"><img src="/HynobeesLogo.jpeg" alt="Hynobees" width={1536} height={1024} /></a>
          <nav aria-label="Footer navigation">{navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
        </div>
        <div className="hs-container hs-footer-bottom">
          <p>© {new Date().getFullYear()} Hynobees. All rights reserved.</p>
          <p>Enterprise IT Services · QAD · SAP · Cloud · DevOps · AWS</p>
        </div>
      </footer>
    </div>
  );
}
