import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPaymentStatus, getPublicCheckout, submitStkPush } from "../api/client";
import Button from "../components/Button";
import Logo from "../components/Logo";

const POLL_MS = 3000; // how often we ask the server how the payment went
const GIVE_UP_SECONDS = 180; // stop waiting after this long and tell the customer what to do

const OUTCOME_TITLES = {
  cancelled: "Payment cancelled",
  expired: "Payment timed out",
  failed: "Payment unsuccessful",
};

// Stages: form -> submitting -> waiting -> success | failed | timeout
export default function PublicCheckout() {
  const { publicId } = useParams();
  const [page, setPage] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [stage, setStage] = useState("form");
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(null);
  const [result, setResult] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [connectionIssue, setConnectionIssue] = useState(false);
  const [pollRun, setPollRun] = useState(0); // bump to restart polling for the same payment

  useEffect(() => {
    getPublicCheckout(publicId)
      .then(({ data }) => {
        setPage(data);
        if (data.page_type === "flexible" && data.amount) setAmount(String(Math.trunc(data.amount)));
      })
      .catch(() => setNotFound(true));
  }, [publicId]);

  // Ask the server how the payment went until it has an answer.
  useEffect(() => {
    if (stage !== "waiting" || !requestId) return;

    let stopped = false;
    let timer;
    let misses = 0;
    const startedAt = Date.now();
    setElapsed(0);
    setConnectionIssue(false);

    const tick = async () => {
      try {
        const { data } = await getPaymentStatus(publicId, requestId);
        if (stopped) return;
        misses = 0;
        setConnectionIssue(false);
        if (data.status !== "pending") {
          setResult(data);
          setStage(data.status === "completed" ? "success" : "failed");
          return;
        }
      } catch {
        if (stopped) return;
        misses += 1;
        if (misses >= 3) setConnectionIssue(true);
      }

      if (Date.now() - startedAt > GIVE_UP_SECONDS * 1000) {
        setStage("timeout");
        return;
      }
      timer = setTimeout(tick, POLL_MS);
    };

    timer = setTimeout(tick, POLL_MS);
    const clock = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);

    return () => {
      stopped = true;
      clearTimeout(timer);
      clearInterval(clock);
    };
  }, [stage, requestId, publicId, pollRun]);

  const resetToForm = useCallback(() => {
    setError(null);
    setResult(null);
    setRequestId(null);
    setStage("form");
  }, []);

  const keepWaiting = () => {
    setPollRun((n) => n + 1);
    setStage("waiting");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setStage("submitting");
    try {
      const payload = { phone_number: phone };
      if (page.page_type !== "fixed" && amount) payload.amount = amount;
      const { data } = await submitStkPush(publicId, payload);
      setRequestId(data.checkout_request_id);
      setStage("waiting");
    } catch (err) {
      const d = err.response?.data;
      setError(
        d?.detail ||
          d?.phone_number?.[0] ||
          d?.amount?.[0] ||
          (err.response
            ? "Something went wrong sending the payment request. Please try again."
            : "You appear to be offline. Check your connection and try again.")
      );
      setStage("form");
    }
  };

  if (notFound) {
    return (
      <Shell>
        <Card>
          <div className="py-6 text-center">
            <p className="font-display text-2xl text-text">This link isn't available</p>
            <p className="mt-2 text-sm text-text-soft">
              The payment link may have been turned off or typed incorrectly. Please check
              with the business that sent it to you.
            </p>
          </div>
        </Card>
      </Shell>
    );
  }

  if (!page) {
    return (
      <Shell>
        <div className="flex justify-center py-24">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-ink/12 border-t-brand" />
        </div>
      </Shell>
    );
  }

  const fixed = page.page_type === "fixed";
  const minAmount = page.page_type === "flexible" && page.amount ? Math.trunc(page.amount) : 1;
  const shownAmount = result?.amount ?? (fixed ? page.amount : amount || null);
  const formatKES = (v) => (v == null || v === "" ? "—" : `KES ${Number(v).toLocaleString()}`);

  return (
    <Shell>
      <Card>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand-soft">
            {page.business_name?.[0]?.toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-text">{page.business_name}</p>
            <p className="truncate text-xs text-text-soft">{page.title}</p>
          </div>
        </div>

        {(stage === "form" || stage === "submitting") && (
          <form onSubmit={onSubmit} className="mt-8">
            {page.description && <p className="mb-6 text-sm text-text-soft">{page.description}</p>}

            {fixed && (
              <div className="mb-6">
                <p className="text-xs text-text-soft">Amount due</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-text">
                  {formatKES(page.amount)}
                </p>
              </div>
            )}

            <div className="space-y-4">
              {!fixed && (
                <Field
                  label={
                    page.page_type === "flexible"
                      ? `Amount (KES), minimum ${minAmount.toLocaleString()}`
                      : "Amount (KES)"
                  }
                >
                  <input
                    required
                    type="number"
                    inputMode="numeric"
                    min={minAmount}
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              )}

              <Field label="M-Pesa phone number">
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="07XX XXX XXX"
                  className={inputClass}
                />
              </Field>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-lg bg-coral/10 px-3 py-2.5 text-sm text-coral">
                {error}
              </p>
            )}

            <Button type="submit" className="mt-6 w-full" size="lg" loading={stage === "submitting"}>
              {stage === "submitting" ? "Sending request…" : "Pay with M-Pesa"}
            </Button>
            <p className="mt-3 text-center text-xs text-text-soft">
              You'll get a prompt on your phone to enter your M-Pesa PIN.
            </p>
          </form>
        )}

        {stage === "waiting" && (
          <div role="status" aria-live="polite" className="float-in mt-10 flex flex-col items-center text-center">
            <span className="h-12 w-12 animate-spin rounded-full border-[3px] border-brand/15 border-t-brand" />
            <p className="mt-6 text-xl font-semibold text-text">Check your phone</p>
            <p className="mt-2 max-w-xs text-sm text-text-soft">
              Enter your M-Pesa PIN on the prompt sent to{" "}
              <span className="font-medium text-text">{phone}</span> to pay{" "}
              <span className="font-medium text-text">{formatKES(shownAmount)}</span>.
            </p>
            <p className="mt-5 text-xs text-text-soft">
              Waiting for confirmation · {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
            </p>
            {connectionIssue && (
              <p className="mt-3 text-xs text-coral">
                Having trouble checking your payment. We'll keep trying.
              </p>
            )}
            {elapsed >= 30 && (
              <button onClick={resetToForm} className="mt-6 text-sm font-medium text-brand-soft hover:underline">
                Didn't get a prompt? Go back
              </button>
            )}
          </div>
        )}

        {stage === "success" && (
          <div role="status" aria-live="polite" className="float-in mt-10 flex flex-col items-center text-center">
            <Icon tone="success" />
            <p className="mt-6 text-xl font-semibold text-text">Payment successful</p>
            <p className="mt-2 text-sm text-text-soft">
              {formatKES(result?.amount ?? shownAmount)} paid to {page.business_name}.
            </p>

            <dl className="mt-8 w-full divide-y divide-ink/8 rounded-xl border border-ink/10 text-sm">
              {result?.receipt_number && <Row label="M-Pesa receipt" value={result.receipt_number} mono />}
              <Row label="Amount" value={formatKES(result?.amount ?? shownAmount)} />
              <Row label="Paid to" value={page.business_name} />
              {result?.paid_at && <Row label="Date" value={new Date(result.paid_at).toLocaleString()} />}
            </dl>

            <p className="mt-6 text-xs text-text-soft">
              A confirmation SMS from M-Pesa is on its way. You can close this page.
            </p>
          </div>
        )}

        {stage === "failed" && (
          <div role="alert" className="float-in mt-10 flex flex-col items-center text-center">
            <Icon tone={result?.status === "cancelled" ? "neutral" : "error"} />
            <p className="mt-6 text-xl font-semibold text-text">
              {OUTCOME_TITLES[result?.status] ?? OUTCOME_TITLES.failed}
            </p>
            <p className="mt-2 max-w-xs text-sm text-text-soft">
              {result?.message || "The payment could not be completed."}
            </p>
            <Button className="mt-8 w-full" size="lg" onClick={resetToForm}>
              Try again
            </Button>
          </div>
        )}

        {stage === "timeout" && (
          <div role="alert" className="float-in mt-10 flex flex-col items-center text-center">
            <Icon tone="neutral" />
            <p className="mt-6 text-xl font-semibold text-text">Still waiting for confirmation</p>
            <p className="mt-2 max-w-xs text-sm text-text-soft">
              We haven't heard back yet. If you entered your PIN, you'll receive an M-Pesa SMS
              shortly. Please check it before paying again.
            </p>
            <Button className="mt-8 w-full" size="lg" onClick={keepWaiting}>
              Check again
            </Button>
            <button onClick={resetToForm} className="mt-4 text-sm font-medium text-text-soft hover:text-text">
              Start over
            </button>
          </div>
        )}
      </Card>
    </Shell>
  );
}

const inputClass =
  "w-full rounded-lg border border-ink/12 bg-white/70 px-4 py-3 text-base text-text outline-none transition-colors placeholder:text-text-soft/60 focus:border-brand focus:ring-2 focus:ring-brand/25";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-text-soft">{label}</span>
      {children}
    </label>
  );
}

function Row({ label, value, mono = false }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-text-soft">{label}</dt>
      <dd className={"text-right font-medium text-text " + (mono ? "font-mono text-xs tracking-wide" : "")}>
        {value}
      </dd>
    </div>
  );
}

function Icon({ tone }) {
  const styles = {
    success: "bg-teal/10 text-teal",
    error: "bg-coral/10 text-coral",
    neutral: "bg-ink/5 text-text-soft",
  };
  const paths = {
    success: "M5 13l4 4L19 7",
    error: "M6 6l12 12M18 6L6 18",
    neutral: "M12 7v6m0 4h.01",
  };
  return (
    <span className={`flex h-14 w-14 items-center justify-center rounded-full ${styles[tone]}`}>
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={paths[tone]} />
      </svg>
    </span>
  );
}

function Card({ children }) {
  return (
    <div className="glass float-in w-full max-w-md rounded-2xl p-6 shadow-[0_30px_80px_-30px_rgba(80,52,20,0.4)] sm:p-8">
      {children}
    </div>
  );
}

function Shell({ children }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center overflow-hidden bg-parchment px-4 py-10">
      <div className="glow-hero glow-fade pointer-events-none absolute inset-x-0 top-0 h-[480px]" />
      <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[480px]" />
      <div className="relative flex w-full flex-1 flex-col items-center justify-center">{children}</div>
      <footer className="relative mt-8 flex flex-col items-center gap-2 text-xs text-text-soft">
        <span className="inline-flex items-center gap-1.5">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          Secure payment via M-Pesa
        </span>
        <span className="inline-flex items-center gap-1.5 opacity-80">
          Powered by <Logo size="sm" className="text-text-soft" />
        </span>
      </footer>
    </div>
  );
}
