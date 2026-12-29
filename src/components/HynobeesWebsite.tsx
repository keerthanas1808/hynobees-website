import React, { useMemo, useState } from "react";

type FormState = {
  name: string;
  email: string;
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

// Enable only after the separate payroll portal has passed its production security checks.
const EMPLOYEE_PORTAL_URL = "https://portal.hynobees.com";
const employeePortalEnabled = import.meta.env.VITE_EMPLOYEE_PORTAL_ENABLED === "true";

const initialForm: FormState = {
  name: "",
  email: "",
  company: "",
  message: "",
};

function buildMailtoLink(form: FormState): string {
  const subject = encodeURIComponent(`Enquiry from ${form.name || "Website Visitor"}`);
  const body = encodeURIComponent(
    [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Company: ${form.company}`,
      "",
      "Message:",
      form.message,
    ].join("\n")
  );

  return `mailto:hr@hynobees.com?subject=${subject}&body=${body}`;
}

export default function HynobeesWebsite() {
  const [form, setForm] = useState<FormState>(initialForm);

  const mailtoHref = useMemo(() => buildMailtoLink(form), [form]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    window.location.href = buildMailtoLink(form);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-5 lg:px-8">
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

          <div className="flex flex-wrap items-center gap-2">
            {employeePortalEnabled ? (
              <a
                href={EMPLOYEE_PORTAL_URL}
                className="rounded-2xl border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/5"
              >
                Employee Login
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="Employee portal is not yet available"
                className="cursor-not-allowed rounded-2xl border border-white/15 px-4 py-2 text-sm font-medium text-slate-400"
              >
                Employee Login
              </button>
            )}
            <a
              href="#contact"
              className="rounded-2xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/20"
            >
              Get in Touch
            </a>
          </div>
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
                  Share your requirement and your email application will open with a
                  pre-filled message to our team.
                </p>

                <div className="mt-5 grid gap-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={handleChange}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Your email address"
                    value={form.email}
                    onChange={handleChange}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                    required
                  />
                  <input
                    type="text"
                    name="company"
                    placeholder="Company name"
                    value={form.company}
                    onChange={handleChange}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                  />
                  <textarea
                    name="message"
                    placeholder="Tell us about your requirement"
                    value={form.message}
                    onChange={handleChange}
                    rows={5}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                    required
                  />

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="submit"
                      className="rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]"
                    >
                      Send Enquiry
                    </button>
                    <a
                      href={mailtoHref}
                      className="rounded-2xl border border-white/10 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/5"
                    >
                      Open Email App
                    </a>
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