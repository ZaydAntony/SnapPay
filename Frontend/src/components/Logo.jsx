export default function Logo({ size = "md", className = "" }) {
  const box = size === "sm" ? "h-6 w-6 rounded-md" : "h-8 w-8 rounded-[10px]";
  const icon = size === "sm" ? "h-3 w-3" : "h-4 w-4";
  const text = size === "sm" ? "text-base" : "text-xl";
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className={`flex items-center justify-center bg-gradient-to-br from-[#43342a] to-[#17110d] shadow-[0_6px_16px_-6px_rgba(42,32,25,0.7)] ${box}`}>
        <svg viewBox="0 0 24 24" className={`${icon} text-[#e3c88f]`} fill="currentColor" aria-hidden="true">
          <path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.8L13.5 2Z" />
        </svg>
      </span>
      <span className={`font-display ${text} text-current`}>SnapPay</span>
    </span>
  );
}
