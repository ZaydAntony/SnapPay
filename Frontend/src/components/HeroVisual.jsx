const CARDS = [
  {
    id: "business",
    name: "SNAPPAY BUSINESS",
    number: "••••  4829",
    tone: "from-[#e9c98b] via-[#d3aa65] to-[#a77c3e]",
    ink: "text-[#3c2a14]",
    chip: "bg-[#80602d]/35",
    angle: -13,
    float: "card-float-one",
  },
  {
    id: "developer",
    name: "SNAPPAY DEVELOPER",
    number: "••••  0916",
    tone: "from-[#fffdf8] via-[#f3ead8] to-[#d9c8a9]",
    ink: "text-[#392c21]",
    chip: "bg-[#392c21]/15",
    angle: 0,
    float: "card-float-two",
  },
  {
    id: "payments",
    name: "SNAPPAY PAYMENTS",
    number: "••••  7351",
    tone: "from-[#514033] via-[#30231a] to-[#17100c]",
    ink: "text-[#f0dfbd]",
    chip: "bg-[#ecd9ae]/25",
    angle: 13,
    float: "card-float-three",
  },
];

function Card({ card }) {
  return (
    <div
      aria-hidden="true"
      className={`relative aspect-[1.62/1] w-[min(76vw,310px)] overflow-hidden rounded-[22px] shadow-[0_26px_55px_-24px_rgba(40,25,10,0.65)] ring-1 ring-black/10 ${card.float} ${card.ink}`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${card.tone} ${card.ink}`} />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0)_42%)]" />

      <div className="relative flex items-center justify-between p-5">
        <span className="flex items-center gap-2 text-[11px] font-bold tracking-[0.13em]">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.8L13.5 2Z" />
          </svg>
          SnapPay
        </span>
        <svg viewBox="0 0 24 24" className="h-5 w-5 opacity-65" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d="M8 8a6 6 0 0 1 0 8M12 5.5a10 10 0 0 1 0 13M16 3a14 14 0 0 1 0 18" />
        </svg>
      </div>

      <div className={`relative ml-5 h-7 w-10 rounded-md border border-black/10 ${card.chip}`}>
        <span className="absolute left-1/2 top-0 h-full w-px bg-current/20" />
        <span className="absolute left-0 top-1/2 h-px w-full bg-current/20" />
      </div>

      <div className={`relative px-5 pt-4 ${card.ink}`}>
        <p className="font-mono text-sm tracking-[0.18em]">{card.number}</p>
        <div className="mt-3 flex items-end justify-between">
          <span className="text-[9px] font-semibold tracking-[0.16em] opacity-65">{card.name}</span>
          <span className="text-[9px] font-semibold tracking-[0.16em] opacity-65">VISA</span>
        </div>
      </div>
    </div>
  );
}

export default function HeroVisual() {
  return (
    <div className="relative mx-auto flex w-full max-w-[560px] items-center justify-center py-5 sm:py-8">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/30 blur-[80px] sm:h-[390px] sm:w-[390px]" />

      <div className="relative h-[265px] w-full sm:h-[340px] lg:h-[380px]">
        {CARDS.map((card, index) => {
          const spread = index - 1;
          const horizontalOffset =
            spread === 0
              ? "0px"
              : spread < 0
                ? "-clamp(42px, 13vw, 112px)"
                : "clamp(42px, 13vw, 112px)";

          return (
            <div
              key={card.id}
              className="absolute top-1/2"
              style={{
                left: `calc(50% + ${horizontalOffset})`,
                zIndex: 10 + index,
                transform: `translate(-50%, -50%) rotate(${card.angle}deg)`,
              }}
            >
              <Card card={card} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
