const CARDS = [
  {
    id: "business",
    name: "SNAPPAY BUSINESS",
    number: "••••  4829",
    tone: "from-[#e9c98b] via-[#d3aa65] to-[#a77c3e]",
    ink: "text-[#3c2a14]",
    chip: "bg-[#80602d]/35",
    animation: "shuffle-card-a",
  },
  {
    id: "developer",
    name: "SNAPPAY DEVELOPER",
    number: "••••  0916",
    tone: "from-[#fffdf8] via-[#f3ead8] to-[#d9c8a9]",
    ink: "text-[#392c21]",
    chip: "bg-[#392c21]/15",
    animation: "shuffle-card-b",
  },
  {
    id: "payments",
    name: "SNAPPAY PAYMENTS",
    number: "••••  7351",
    tone: "from-[#514033] via-[#30231a] to-[#17100c]",
    ink: "text-[#f0dfbd]",
    chip: "bg-[#ecd9ae]/25",
    animation: "shuffle-card-c",
  },
];

function Card({ card }) {
  return (
    <div
      aria-hidden="true"
      className={`relative aspect-[0.68/1] w-[min(28vw,178px)] min-w-[88px] overflow-hidden rounded-[18px] shadow-[0_26px_55px_-24px_rgba(40,25,10,0.65)] ring-1 ring-black/10 sm:w-[min(17vw,190px)] sm:rounded-[22px] ${card.ink}`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${card.tone}`} />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0)_42%)]" />

      <div className="relative flex items-center justify-between px-3 pt-4 sm:px-4 sm:pt-5">
        <span className="flex items-center gap-1.5 text-[9px] font-bold tracking-[0.1em] sm:text-[10px]">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.8L13.5 2Z" />
          </svg>
          SnapPay
        </span>
        <svg viewBox="0 0 24 24" className="h-4 w-4 opacity-65" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d="M8 8a6 6 0 0 1 0 8M12 5.5a10 10 0 0 1 0 13M16 3a14 14 0 0 1 0 18" />
        </svg>
      </div>

      <div className={`relative ml-3 mt-5 h-6 w-8 rounded-md border border-black/10 sm:ml-4 sm:mt-7 sm:h-7 sm:w-10 ${card.chip}`}>
        <span className="absolute left-1/2 top-0 h-full w-px bg-current/20" />
        <span className="absolute left-0 top-1/2 h-px w-full bg-current/20" />
      </div>

      <div className={`relative px-3 pt-4 sm:px-4 sm:pt-5 ${card.ink}`}>
        <p className="font-mono text-[10px] tracking-[0.1em] sm:text-xs sm:tracking-[0.14em]">{card.number}</p>
        <div className="mt-5 flex flex-col gap-1 sm:mt-7">
          <span className="text-[7px] font-semibold tracking-[0.12em] opacity-65 sm:text-[8px]">{card.name}</span>
          <span className="text-[8px] font-bold tracking-[0.15em] opacity-65 sm:text-[9px]">VISA</span>
        </div>
      </div>
    </div>
  );
}

export default function HeroVisual() {
  return (
    <div className="relative mx-auto flex w-full max-w-[560px] items-center justify-center py-8 sm:py-10">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/25 blur-[80px] sm:h-[390px] sm:w-[390px]" />

      <div className="relative h-[340px] w-full sm:h-[420px]">
        {CARDS.map((card) => (
          <div
            key={card.id}
            className={`absolute left-1/2 top-1/2 ${card.animation}`}
          >
            <Card card={card} />
          </div>
        ))}
      </div>
    </div>
  );
}
