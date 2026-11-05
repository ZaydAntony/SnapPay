// Three upright payment cards fanned out like a hand of cards.
// Each card is drawn landscape, then rotated a quarter turn so the
// text runs top-to-bottom, the way the reference design shows them.

const TONES = {
  gold: {
    face: "bg-gradient-to-br from-[#ecd49c] via-[#d2ac66] to-[#a67c3a] text-[#3b2a12]",
    chip: "bg-[#8d6a2d]/35",
  },
  ivory: {
    face: "bg-gradient-to-br from-[#fffdf8] via-[#f6efe1] to-[#e2d4b8] text-[#3a2d24]",
    chip: "bg-[#3a2d24]/15",
  },
  espresso: {
    face: "bg-gradient-to-br from-[#44352b] via-[#261c16] to-[#110c08] text-[#ecd9ae]",
    chip: "bg-[#ecd9ae]/25",
  },
};

function CardFace({ tone, name, last4, exp }) {
  const t = TONES[tone];
  return (
    <div className={`relative h-[150px] w-[240px] overflow-hidden rounded-2xl p-4 shadow-[0_22px_40px_-18px_rgba(40,25,10,0.55)] ring-1 ring-black/10 ${t.face}`}>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.4)_0%,rgba(255,255,255,0)_42%)]" />
      <div className="relative flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.8L13.5 2Z" />
          </svg>
          SnapPay
        </span>
        <svg viewBox="0 0 24 24" className="h-4 w-4 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M8 8a6 6 0 0 1 0 8M12 5.5a10 10 0 0 1 0 13M16 3a14 14 0 0 1 0 18" />
        </svg>
      </div>
      <div className={`relative mt-4 h-5 w-7 rounded-[4px] ${t.chip}`} />
      <p className="relative mt-3 text-[8px] uppercase tracking-[0.18em] opacity-60">Card number</p>
      <p className="relative font-mono text-[13px] tracking-[0.14em]">•••• •••• •••• {last4}</p>
      <div className="relative mt-2 flex items-end justify-between">
        <div>
          <p className="text-[7px] uppercase tracking-[0.18em] opacity-60">Name</p>
          <p className="text-[11px] font-medium">{name}</p>
        </div>
        <div className="text-right">
          <p className="text-[7px] uppercase tracking-[0.18em] opacity-60">Exp</p>
          <p className="font-mono text-[10px]">{exp}</p>
        </div>
      </div>
    </div>
  );
}

function Upright({ children }) {
  return (
    <div className="relative h-[240px] w-[150px]">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90">
        {children}
      </div>
    </div>
  );
}

const CARDS = [
  { tone: "gold", name: "Zawadi Coffee", last4: "7741", exp: "08/28", left: 14, bottom: -78, tilt: -7, delay: "-1s" },
  { tone: "ivory", name: "Otieno Mwangi", last4: "0319", exp: "11/27", left: 118, bottom: -52, tilt: -3, delay: "-3s" },
  { tone: "espresso", name: "Wanjiru Kamau", last4: "2568", exp: "05/28", left: 230, bottom: -22, tilt: 5, delay: "-5s" },
];

export default function PayCards({ className = "" }) {
  return (
    <div className={`relative h-[230px] w-[440px] max-w-full overflow-hidden sm:h-[260px] ${className}`}>
      {CARDS.map((c) => (
        <div key={c.name} className="absolute" style={{ left: c.left, bottom: c.bottom }}>
          <div style={{ transform: `rotate(${c.tilt}deg)`, transformOrigin: "bottom center" }}>
            <div className="drift-slow" style={{ animationDelay: c.delay }}>
              <Upright>
                <CardFace {...c} />
              </Upright>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
