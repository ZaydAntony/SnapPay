import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import Button from "../components/Button";
import Logo from "../components/Logo";

export default function Register() {
  const { register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await register(form);
      push("Account created. Let's set up your payment profile.", "success");
      navigate("/dashboard");
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === "object") {
        setErrors(data);
      } else {
        setErrors({ non_field_errors: ["Something went wrong. Try again."] });
      }
    } finally {
      setLoading(false);
    }
  };

  const fieldError = (key) => errors[key]?.[0];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-parchment px-5 py-10">
      <div className="glow-hero glow-fade pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <div className="glass float-in relative w-full max-w-md rounded-2xl p-7 shadow-[0_30px_80px_-30px_rgba(80,52,20,0.4)] sm:p-8">
        <Link to="/" className="mb-8 inline-block text-text">
          <Logo />
        </Link>

        <h1 className="font-display text-3xl text-text">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-text-soft">
          Takes a minute. You'll connect your Daraja app next.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="First name" value={form.first_name} onChange={set("first_name")} error={fieldError("first_name")} />
            <Field label="Last name" value={form.last_name} onChange={set("last_name")} error={fieldError("last_name")} />
          </div>
          <Field label="Username" value={form.username} onChange={set("username")} error={fieldError("username")} required />
          <Field label="Email" type="email" value={form.email} onChange={set("email")} error={fieldError("email")} required />
          <Field label="Password" type="password" value={form.password} onChange={set("password")} error={fieldError("password")} required />

          {fieldError("non_field_errors") && (
            <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">
              {fieldError("non_field_errors")}
            </p>
          )}

          <Button type="submit" className="w-full" loading={loading}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-text-soft">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-soft">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, error, ...props }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-text-soft">
        {label}
      </label>
      <input
        {...props}
        className="w-full rounded-xl border border-ink/12 bg-white/70 px-4 py-3 text-sm text-text outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/25"
      />
      {error && <p className="mt-1 text-xs text-coral">{error}</p>}
    </div>
  );
}
