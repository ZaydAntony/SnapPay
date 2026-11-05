import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-sm text-text-soft md:flex-row">
        <Logo size="sm" className="text-text" />
        <p>Built for businesses accepting M-Pesa across Kenya.</p>
        <p className="text-xs">© {new Date().getFullYear()} SnapPay</p>
      </div>
    </footer>
  );
}
