import { useState } from 'react';
import { GraduationCap, Lock, Mail, Moon, Sun } from 'lucide-react';
import { api, setToken } from '../lib/api';
import { ChalkSticksIcon, ChalkUnderline } from '../components/ChalkMotifs';

export default function LoginPage({ onLoginSuccess, eveningSlate, onToggleShade }) {
  const [email, setEmail] = useState('tutor@tuitionmaster.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.post('/auth/login', { email, password });
      setToken(data.token);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('tutor@tuitionmaster.com');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="chalkboard-bg relative flex min-h-screen items-center justify-center px-4 py-16 text-[#F4F1E6]">
      <div className="chalkboard-grain pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

      {/* Top Wooden Header Bar */}
      <div className="wood-header-bar fixed inset-x-0 top-0 z-20 flex h-16 items-center justify-between px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#7C4D2B] bg-[#D4AF37] text-[#16261F]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-chalk text-2xl text-[#F4F1E6]">Tuition Master</span>
        </div>

        <button
          type="button"
          onClick={onToggleShade}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-dashed border-[rgba(244,241,230,0.35)] text-[#F4F1E6] transition hover:border-[#D4AF37]"
          aria-label="Toggle chalkboard shade"
        >
          {eveningSlate ? (
            <Sun className="h-4.5 w-4.5 text-[#D4AF37]" />
          ) : (
            <Moon className="h-4.5 w-4.5 text-[#B8C4B9]" />
          )}
        </button>
      </div>

      {/* Wooden-Framed Slate Sign-In Card */}
      <div className="wood-frame relative z-10 mt-10 w-full max-w-md rounded-xl p-6 sm:p-8">
        <div className="mb-6 border-b border-dashed border-[rgba(244,241,230,0.3)] pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold text-[#D4AF37]">
            <ChalkSticksIcon className="h-3.5 w-3.5" />
            Teacher&apos;s Desk
          </span>
          <h1 className="font-chalk mt-3 text-4xl leading-none text-[#F4F1E6]">
            Tuition Master
          </h1>
          <ChalkUnderline className="mt-1.5 h-2 w-36" />
          <p className="mt-2.5 text-sm text-[#B8C4B9]">
            Sign in to manage batches, daily roll call, fees &amp; student test scores.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-[#E8985E]/60 bg-[#E8985E]/15 px-4 py-3 text-sm text-[#E8985E]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Tutor Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#B8C4B9]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="chalk-input w-full pl-10 pr-4 text-sm"
                placeholder="tutor@tuitionmaster.com"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#B8C4B9]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="chalk-input w-full pl-10 pr-4 text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-brass mt-2 w-full px-4 py-3 text-sm disabled:opacity-60"
          >
            {loading ? 'Opening Register...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 rounded-lg border border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E]/85 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
              Demo Credentials
            </span>
            <button
              type="button"
              onClick={fillDemo}
              className="min-h-[36px] px-2 text-xs font-semibold text-[#F4F1E6] underline decoration-[#D4AF37] underline-offset-4 hover:text-[#D4AF37]"
            >
              Fill Demo
            </button>
          </div>
          <p className="font-data mt-2 text-xs text-[#B8C4B9]">
            Email: <code className="font-mono text-[#F4F1E6]">tutor@tuitionmaster.com</code>
          </p>
          <p className="font-data mt-0.5 text-xs text-[#B8C4B9]">
            Password: <code className="font-mono text-[#F4F1E6]">admin123</code>
          </p>
        </div>
      </div>
    </div>
  );
}
