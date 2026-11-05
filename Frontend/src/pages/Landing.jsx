import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";
import Logo from "../components/Logo";
import HeroVisual from "../components/HeroVisual";

function HeroNav() {
  const { user } = useAuth();

  return (
    <header className="relative z-10 flex items-center justify-between gap-4 px-6 py-5 sm:px-10 lg:px-14">
      <Link to="/" className="text-ink" aria-label="SnapPay home">
        <Logo />
      </Link>

      <div className="flex items-center gap-3">
        {user ? (
          <Button as={Link} to="/dashboard" size="sm">
            Go to dashboard
          </Button>
        ) : (
          <>
            <Link
              to="/login"
              className="px-2 py-2 text-sm font-medium text-ink/70 transition-colors hover:text-ink"
            >
              Log in
            </Link>
            <Button as={Link} to="/register" size="sm">
              Get started
            </Button>
          </>
        )}
      </div>
    </header>
  );
}

export default function Landing() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-parchment p-2.5 sm:p-4">
      <section className="relative flex min-h-[calc(100svh-1.25rem)] flex-col overflow-hidden rounded-[26px] border border-ink/10 bg-[#f8f2e6] shadow-[0_40px_100px_-50px_rgba(80,52,20,0.35)] sm:min-h-[calc(100svh-2rem)] sm:rounded-[32px]">
        <div className="glow-hero pointer-events-none absolute inset-0" />
        <div className="grid-bg pointer-events-none absolute inset-0" />

        <HeroNav />

        <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-6 pb-12 pt-6 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-14 lg:py-12">
          <div className="float-in order-2 min-w-0 lg:order-1">
            <HeroVisual />
          </div>

          <div className="float-in order-1 max-w-2xl lg:order-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-brand-soft sm:text-xs">
              Payments infrastructure for developers
            </p>

            <h1 className="mt-6 text-balance font-display text-[2.8rem] leading-[1.04] tracking-[-0.045em] text-ink sm:text-6xl lg:text-[4.2rem]">
              Ship payments.
              <br />
              <span className="font-light">Skip the plumbing.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-text-soft sm:text-lg sm:leading-8">
              Add M-Pesa checkout to your product without wrestling with
              payment flows, STK callbacks, and transaction handling. Drop in
              SnapPay's ready-to-use checkout and get back to building.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {user ? (
                <Button as={Link} to="/dashboard" size="lg">
                  Open dashboard
                  <span aria-hidden="true">→</span>
                </Button>
              ) : (
                <>
                  <Button as={Link} to="/register" size="lg">
                    Start building
                    <span aria-hidden="true">→</span>
                  </Button>
                  <Link
                    to="/login"
                    className="rounded-lg px-4 py-3 text-sm font-semibold text-ink/70 transition-colors hover:text-ink"
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>

            <p className="mt-7 text-xs text-ink/50">
              Ready-to-use checkout · M-Pesa Daraja · Transaction tracking
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
