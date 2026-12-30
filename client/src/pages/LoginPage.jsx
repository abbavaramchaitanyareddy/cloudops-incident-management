import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CloudCog, Lock, Mail, ArrowRight, ShieldCheck, Activity, Zap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../utils/formatters';

export const LoginPage = () => {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      toast.success(`Welcome back, ${user.name}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left branding panel */}
      <div className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-navy-900 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-violet-600/25 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 shadow-lg">
            <CloudCog className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight">CloudOps</p>
            <p className="text-xs font-medium uppercase tracking-widest text-slate-400">
              Frigga Cloud Labs
            </p>
          </div>
        </div>

        <div className="relative space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-brand-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Enterprise Incident Command
          </span>
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Resolve cloud incidents before they impact customers.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Centralize triage, coordinate on-call engineers, track root-cause analyses, and monitor
            SLA velocity across your entire infrastructure stack.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-4">
            {[
              { icon: Activity, text: 'Real-time operational metrics & priority breakdowns' },
              { icon: ShieldCheck, text: 'Role-based access control for Admins & Developers' },
              { icon: Zap, text: 'Fast search, filtering, and resolution note workflows' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-slate-200">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-brand-300">
                  <Icon className="h-4 w-4" />
                </div>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-slate-500">
          CloudOps — Cloud Infrastructure &amp; Incident Management System
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-violet-500">
              <CloudCog className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-base font-extrabold text-slate-900">CloudOps</p>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Incident Management
              </p>
            </div>
          </div>

          <div className="card p-7 sm:p-9">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Sign in to your account
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Enter your credentials to access the operations dashboard.
            </p>

            {error && (
              <div
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                role="alert"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="label-text">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@company.com"
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="label-text">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full py-3">
                {submitting ? 'Signing in...' : 'Sign In'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
