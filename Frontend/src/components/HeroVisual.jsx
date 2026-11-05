import { useEffect, useState } from "react";

// A looping product preview: a payment goes from "waiting for PIN" to
// "paid" on the customer's card while the merchant's feed updates live.
const ROWS = [
  { biz: "Amani Bookshop", amount: "850", status: "completed" },
  { biz: "Jiko Grill", amount: "1,200", status: "live" },
  { biz: "Mama Njeri Fashions", amount: "2,450", status: "cancelled" },
];

const BADGE = {
  completed: "bg-teal/15 text-teal",
  pending: "bg-amber-500/15 text-amber-700",
  cancelled: "bg-ink/8 text-text-soft",
};

export default function HeroVisual() {
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setPaid((p) => !p), 3800);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      {/* blue halo behind the window */}
      <div className="absolute -inset-x-6 -inset-y-10 -z-10 rounded-[3rem] bg-gold/30 blur-3xl" />

      <div className="glass overflow-hidden rounded-2xl shadow-[0_30px_80px_-30px_rgba(80,52,20,0.4)]">
        <div className="flex items-center gap-2 border-b border-ink/8 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="ml-3 truncate rounded-md bg-ink/5 px-3 py-1 font-mono text-[10px] text-text-soft">
            snappay · transactions
          </span>
        </div>

        <div className="grid gap-px bg-ink/5 md:grid-cols-5">
          {/* merchant feed */}
          <div className="bg-white/50 p-5 md:col-span-3">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-text-soft">Received today</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">
                  KES {paid ? "5,500" : "4,300"}
                </p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-teal/10 px-2.5 py-1 text-[10px] font-semibold text-teal">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal" />
                Live
              </span>
            </div>

            <ul className="mt-5 space-y-2">
              {ROWS.map((r) => {
                const status = r.status === "live" ? (paid ? "completed" : "pending") : r.status;
                return (
                  <li
                    key={r.biz}
                    className="flex items-center justify-between gap-3 rounded-xl border border-ink/6 bg-white/60 px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{r.biz}</p>
                      <p className="text-[11px] text-text-soft">KES {r.amount}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize transition-colors duration-500 ${BADGE[status]}`}
                    >
                      {status}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* customer card */}
          <div className="relative flex items-center justify-center bg-white/50 p-5 md:col-span-2">
            <div className="drift w-full rounded-2xl border border-ink/10 bg-surface p-4 shadow-2xl">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand/20 text-[11px] font-semibold text-brand-soft">
                  J
                </span>
                <p className="text-xs font-semibold">Jiko Grill</p>
              </div>

              <div className="mt-5 flex flex-col items-center text-center">
                {paid ? (
                  <span className="float-in flex h-11 w-11 items-center justify-center rounded-full bg-teal/15 text-teal">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                ) : (
                  <span className="h-11 w-11 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
                )}
                <p className="mt-3 text-sm font-semibold">
                  {paid ? "Payment successful" : "Check your phone"}
                </p>
                <p className="mt-1 text-[11px] text-text-soft">
                  {paid ? "KES 1,200 · Receipt confirmed" : "Enter your M-Pesa PIN to pay KES 1,200"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
