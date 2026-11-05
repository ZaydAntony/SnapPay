export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  children,
  disabled,
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-60";
  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3.5 text-base",
  };
  const variants = {
    primary:
      "bg-brand text-parchment shadow-brand hover:bg-brand-deep active:scale-[0.98]",
    dark: "bg-white text-ink hover:bg-white/90 active:scale-[0.98]",
    outline:
      "border border-ink/15 bg-white/50 text-text hover:border-ink/35 hover:bg-white/80 active:scale-[0.98]",
    ghost: "text-text-soft hover:text-text",
    danger: "bg-coral/10 text-coral hover:bg-coral/20 active:scale-[0.98]",
  };

  return (
    <Component
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </Component>
  );
}
