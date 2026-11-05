import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import Button from "../components/Button";
import Logo from "../components/Logo";

export default function Login() {
  const { login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(form.username, form.password);
      push("Welcome back.", "success");
      navigate("/dashboard");
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        "Couldn't sign you in. Check your username and password.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-parchment px-5 py-10">
      <div className="glow-hero glow-fade pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <div className="glass float-in relative w-full max-w-sm rounded-2xl p-7 shadow-[0_30px_80px_-30px_rgba(80,52,20,0.4)] sm:p-8">
        <Link to="/" className="mb-8 inline-block text-text">
          <Logo />
        </Link>

        <h1 className="font-display text-3xl text-text">Welcome back</h1>
        <p className="mt-2 text-sm text-text-soft">
          Log in to manage your payment links.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-soft">
              Username
            </label>
            <input
              required
              autoFocus
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full rounded-xl border border-ink/12 bg-white/70 px-4 py-3 text-sm text-text outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/25"
              placeholder="your_business"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-soft">
              Password
            </label>
            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-ink/12 bg-white/70 px-4 py-3 text-sm text-text outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/25"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" loading={loading}>
            Log in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-text-soft">
          New to SnapPay?{" "}
          <Link to="/register" className="font-semibold text-brand-soft">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
