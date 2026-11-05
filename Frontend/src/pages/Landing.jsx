import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";
import Button from "../components/Button";
import Logo from "../components/Logo";
import PayCards from "../components/PayCards";
import HeroVisual from "../components/HeroVisual";
import TypewriterCode from "../components/TypewriterCode";

const RAILS = [
  { label: "M-PESA", cls: "text-lg font-black tracking-tight" },
  { label: "DARAJA", cls: "text-xs font-semibold tracking-[0.3em]" },
  { label: "KCB Buni", cls: "text-lg font-semibold italic" },
  { label: "Paybill", cls: "font-mono text-sm font-medium" },
  { label: "Till", cls: "text-xl font-light tracking-wide" },
];

const icon = (d) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const FEATURES = [
  {
    icon: icon("M13 2 4 14h7l-1 8 9-12h-7l1-8Z"),
    title: "Get paid from a link",
    body: "Create a checkout page, share the link on WhatsApp or your store, and customers pay with an M-Pesa prompt on their phone.",
  },
  {
    icon: icon("M5 13l4 4L19 7"),
    title: "Every outcome, explained",
    body: "Paid, cancelled, timed out or declined: your customer sees exactly what happened, and you see it in your dashboard.",
  },
  {
    icon: icon("M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6l-8-3Z"),
    title: "Secure by default",
    body: "Consumer keys, secrets and passkeys are encrypted the moment you save them. Nothing sensitive is ever shown again.",
  },
  {
    icon: icon("M4 7h16M4 12h16M4 17h10"),
    title: "Clear transaction history",
    body: "Filter by status, see receipts and amounts at a glance, and watch pending payments settle without refreshing.",
  },
];

const STEPS = [
  { n: "01", title: "Connect your till or paybill", body: "Add your Daraja or KCB Buni credentials once. They're encrypted straight away." },
  { n: "02", title: "Create a checkout page", body: "Set a fixed or flexible amount, add a title, and get a shareable link in seconds." },
  { n: "03", title: "Share it and get paid", body: "Customers pay from their phone. You track every payment from request to receipt." },
];

function Eyebrow({ children }) {
  return <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand-soft">{children}</p>;
}

function Spinner() {
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 100 100" className="absolute inset-0 animate-[spin_22s_linear_infinite]" aria-hidden="true">
        <defs>
          <path id="ring" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text fontSize="7.4" fontWeight="500" className="fill-ink/70" style={{ textTransform: "uppercase" }}>
          <textPath href="#ring" textLength="236" lengthAdjust="spacing">
            Start using SnapPay • Start using SnapPay •
          </textPath>
        </text>
      </svg>
      <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-ink" fill="currentColor" aria-hidden="true">
        <path d="M12 1.5c.6 5.4 3.1 8 8.5 10.5-5.4 2.5-7.9 5.1-8.5 10.5-.6-5.4-3.1-8-8.5-10.5C8.9 9.5 11.4 6.9 12 1.5Z" />
      </svg>
    </div>
  );
}

function HeroNav() {
  const { user } = useAuth();
  return (
    <header className="relative flex items-center gap-6 px-6 py-5 sm:px-10 lg:px-14">
      <Link to="/" className="text-ink">
        <Logo />
      </Link>
      <nav className="ml-4 hidden items-center gap-7 text-xs font-medium text-ink/70 md:flex">
        <a href="#features" className="transition-colors hover:text-ink">Features</a>
        <a href="#live" className="transition-colors hover:text-ink">Live status</a>
        <a href="#how" className="transition-colors hover:text-ink">How it works</a>
        <a href="#developers" className="transition-colors hover:text-ink">Developers</a>
      </nav>
      <span className="mx-2 hidden h-px flex-1 bg-ink/15 lg:block" />
      <div className="ml-auto flex items-center gap-2 lg:ml-0">
        {user ? (
          <Button as={Link} to="/dashboard" size="sm">Dashboard</Button>
        ) : (
          <>
            <Link to="/login" className="px-3 py-2 text-xs font-semibold text-ink/80 hover:text-ink">Log in</Link>
            <Button as={Link} to="/register" size="sm" className="hidden sm:inline-flex">Get started</Button>
          </>
        )}
      </div>
    </header>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-parchment p-2.5 sm:p-4">
      {/* Hero panel */}
      <section className="relative overflow-hidden rounded-[26px] border border-ink/10 bg-[#f8f2e6] shadow-[0_40px_100px_-50px_rgba(80,52,20,0.45)] sm:rounded-[32px]">
        <div className="glow-hero pointer-events-none absolute inset-0" />
        <div className="grid-bg pointer-events-none absolute inset-0" />

        <HeroNav />

        <div className="relative grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-9 px-6 pt-8 sm:px-10 lg:grid-cols-[1.7fr_1fr] lg:grid-rows-[auto_1fr] lg:px-14 lg:pt-10">
          {/* headline */}
          <div className="relative min-w-0 lg:col-start-1 lg:row-start-1">
            <h1 className="float-in max-w-[40rem] font-display text-[2.6rem] leading-[1.05] text-ink sm:text-6xl lg:text-[3.75rem]">
              Intelligent Payments<br className="hidden sm:block" /> for True <em className="font-light italic">Business</em><br className="hidden sm:block" /> Freedom
            </h1>
            <div className="float-in mt-8 hidden sm:block lg:absolute lg:right-6 lg:top-4 lg:mt-0">
              <Spinner />
            </div>
          </div>

          {/* stats + CTA */}
          <div className="float-in lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:justify-self-end lg:pr-6 lg:pt-12">
            <dl className="grid grid-cols-2 gap-6 lg:grid-cols-1 lg:gap-7">
              <div>
                <dt className="text-5xl font-semibold tracking-tight text-ink">
                  3<span className="ml-0.5 align-top text-xl font-medium">s</span>
                </dt>
                <dd className="mt-1 text-xs text-ink/60">Live status checks</dd>
              </div>
              <div>
                <dt className="text-5xl font-semibold tracking-tight text-ink">
                  0<span className="ml-0.5 align-top text-xl font-medium">%</span>
                </dt>
                <dd className="mt-1 text-xs text-ink/60">Platform fee</dd>
              </div>
            </dl>

            <p className="mt-7 max-w-[17rem] text-[11px] font-medium leading-relaxed text-ink/60">
              Simple. Secure. Transparent. Getting businesses paid, one M-Pesa prompt at a time.
            </p>

            <Button as={Link} to="/register" size="md" className="mt-6 w-full lg:max-w-[17rem] !rounded-md">
              Get Started
            </Button>
          </div>

          {/* cards rise from the strip below */}
          <div className="min-w-0 self-end lg:col-start-1 lg:row-start-2">
            <PayCards />
          </div>
        </div>

        {/* trust strip */}
        <div className="relative grid grid-cols-1 border-t border-ink/12 lg:grid-cols-[auto_1fr_auto]">
          <p className="px-6 py-5 text-[10px] leading-snug text-ink/55 sm:px-10 lg:w-56 lg:px-14">
            Built on trusted rails
            <br />
            across Kenya
          </p>
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 pb-5 text-ink/55 sm:px-10 lg:py-5 lg:pb-5">
            {RAILS.map((r) => (
              <span key={r.label} className={r.cls}>{r.label}</span>
            ))}
          </div>
          <a
            href="#features"
            aria-label="Scroll to features"
            className="hidden items-center justify-center border-l border-ink/12 px-8 text-ink/60 transition-colors hover:text-ink lg:flex"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
          </a>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative py-24">
        <div className="mx-auto max-w-6xl px-3 sm:px-6">
          <Eyebrow>Why SnapPay</Eyebrow>
          <h2 className="mt-3 max-w-xl text-balance font-display text-3xl text-ink sm:text-5xl">
            Payments that feel <em className="font-light italic">effortless</em>.
          </h2>

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="glass group rounded-2xl p-6 transition-colors hover:border-gold/60 sm:p-8">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/20 text-brand-soft">
                  {f.icon}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-soft">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live status */}
      <section id="live" className="relative overflow-hidden rounded-[32px] border border-ink/10 bg-[#f8f2e6] py-24">
        <div className="glow-soft pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-xl text-center">
            <Eyebrow>Live status</Eyebrow>
            <h2 className="mt-3 text-balance font-display text-3xl text-ink sm:text-5xl">
              Watch every payment <em className="font-light italic">settle</em>.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-soft sm:text-base">
              Your customer sees a clear result the moment they pay. You see it on your dashboard
              at the same time, with no refreshing and no guessing.
            </p>
          </div>
          <div className="mt-14">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24">
        <div className="mx-auto max-w-6xl px-3 sm:px-6">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 max-w-xl text-balance font-display text-3xl text-ink sm:text-5xl">
            Live in <em className="font-light italic">three</em> simple steps.
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="glass rounded-2xl p-6 sm:p-8">
                <span className="font-mono text-sm text-brand-soft">{s.n}</span>
                <h3 className="mt-4 text-xl font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-soft">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Developers */}
      <section id="developers" className="border-t border-ink/10 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-3 sm:px-6 lg:grid-cols-2">
          <div>
            <Eyebrow>For developers</Eyebrow>
            <h2 className="mt-3 text-balance font-display text-3xl text-ink sm:text-5xl">
              Prefer your own <em className="font-light italic">checkout</em>?
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-text-soft">
              Create an API checkout and trigger an M-Pesa prompt with a single request from any
              app. We handle tokens, callbacks and status, so you just wire up the button.
            </p>
          </div>
          <div className="flex justify-center lg:justify-end">
            <TypewriterCode />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-[32px] border border-ink/10 bg-[#f8f2e6] py-28">
        <div className="glow-hero pointer-events-none absolute inset-0" />
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-balance font-display text-4xl text-ink sm:text-6xl">
            Start getting paid <em className="font-light italic">today</em>.
          </h2>
          <p className="mx-auto mt-5 max-w-md text-text-soft">
            Free to start. You'll need a till or paybill to go live.
          </p>
          <div className="mt-9 flex justify-center">
            <Button as={Link} to="/register" size="lg">Create your free account</Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
