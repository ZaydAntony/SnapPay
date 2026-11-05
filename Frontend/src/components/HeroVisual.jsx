import { useState } from "react";

const CARDS = [
  {
    id: "business",
    label: "Business",
    name: "SNAPPAY BUSINESS",
    number: "••••  4829",
    tone: "from-[#e9c98b] via-[#d3aa65] to-[#a77c3e]",
    ink: "text-[#3c2a14]",
    chip: "bg-[#80602d]/35",
    offset: "lg:-rotate-[13deg] lg:-translate-x-8 lg:translate-y-5",
  },
  {
    id: "developer",
    label: "Developer",
    name: "SNAPPAY DEVELOPER",
    number: "••••  0916",
    tone: "from-[#fffdf8] via-[#f3ead8] to-[#d9c8a9]",
    ink: "text-[#392c21]",
    chip: "bg-[#392c21]/15",
    offset: "lg:rotate-0 lg:-translate-y-5",
  },
  {
    id: "payments",
    label: "Payments",
    name: "SNAPPAY PAYMENTS",
    number: "••••  7351",
    tone: "from-[#514033] via-[#30231a] to-[#17100c]",
    ink: "text-[#f0dfbd]",
    chip: "bg-[#ecd9ae]/25",
    offset: "lg:rotate-[13deg] lg:translate-x-8 lg:translate-y-5",
  },
];

function Card({ card, active, onSelect, index }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      aria-label={`Select ${card.label} card`}
      className={`group relative w-full max-w-[310px] rounded-[22px] text-left transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a77c3e] ${card.offset} ${active ? "z-20 -translate-y-3 scale-[1.04] lg:-translate-y-8 lg:scale-105" : "z-10 hover:-translate-y-3 hover:scale-[1.02]"}`}
      style={{ animationDelay: `${index * -1.7}s` }}
    >
      <div
        className={`relative aspect-[1.62/1] overflow-hidden rounded-[22px] bg-gradient-to-br p-5 shadow-[0_26px_55px_-24px_rgba(40,25,10,0.65)] ring-1 ring-black/10 transition-shadow duration-500 group-hover:shadow-[0_34px_65px_-22px_rgba(40,25,10,0.55)] ${card.tone} ${card.ink}`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0)_42%)]" />
        <div className="relative flex items-center justify-between">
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

        <div className={`relative mt-6 h-7 w-10 rounded-md border border-black/10 ${card.chip}`}>
          <span className="absolute left-1/2 top-0 h-full w-px bg-current/20" />
          <span className="absolute left-0 top-1/2 h-px w-full bg-current/20" />
        </div>

        <p className="relative mt-4 font-mono text-sm tracking-[0.18em]">{card.number}</p>
        <div className="relative mt-3 flex items-end justify-between">
          <span className="text-[9px] font-semibold tracking-[0.16em] opacity-65">{card.name}</span>
          <span className="text-[9px] font-semibold tracking-[0.16em] opacity-65">VISA</span>
        </div>

        {active && (
          <span className="absolute bottom-3 right-3 rounded-full bg-black/10 px-2 py-1 text-[9px] font-semibold tracking-wide">
            SELECTED
          </span>
        )}
      </div>
    </button>
  );
}

export default function HeroVisual() {
  const [activeCard, setActiveCard] = useState("developer");
  const active = CARDS.find((card) => card.id === activeCard);

  return (
    <div className="relative mx-auto flex w-full max-w-[560px] flex-col items-center py-5 sm:py-10">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/30 blur-[80px] sm:h-[390px] sm:w-[390px]" />
      <div className="relative flex min-h-[250px] w-full items-center justify-center px-2 sm:min-h-[340px] lg:min-h-[390px]">
        <div className="flex w-full flex-col items-center gap-[-12px] lg:relative lg:h-[300px] lg:flex-row lg:justify-center">
          {CARDS.map((card, index) => (
            <div
              key={card.id}
              className={`relative flex w-full justify-center transition-all duration-500 lg:absolute lg:left-1/2 lg:top-1/2 lg:w-[310px] lg:-translate-x-1/2 lg:-translate-y-1/2 ${activeCard === card.id ? "z-30" : "z-10"} `}
            >
              <Card
                card={card}
                index={index}
                active={activeCard === card.id}
                onSelect={() => setActiveCard(card.id)}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-2 flex items-center gap-2 rounded-full border border-ink/10 bg-white/55 p-1.5 shadow-sm backdrop-blur-sm">
        {CARDS.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setActiveCard(card.id)}
            aria-pressed={activeCard === card.id}
            className={`rounded-full px-3 py-2 text-[10px] font-semibold transition-all sm:px-4 sm:text-xs ${activeCard === card.id ? "bg-ink text-parchment shadow-md" : "text-ink/60 hover:bg-white/80 hover:text-ink"}`}
          >
            {card.label}
          </button>
        ))}
      </div>

      <p className="relative mt-3 text-center text-[11px] text-ink/50">
        {active.label} card · Select a card to explore
      </p>
    </div>
  );
}
