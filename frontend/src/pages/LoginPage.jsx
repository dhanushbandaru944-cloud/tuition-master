import { useRef, useState } from 'react';
import {
  Award,
  CalendarCheck,
  ChevronRight,
  GraduationCap,
  IndianRupee,
  Lock,
  Mail,
  Moon,
  Sun,
} from 'lucide-react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { api, setToken } from '../lib/api';
import ClassroomIsometricFigure from '../components/ClassroomIsometricFigure';
import SlateSpotlight from '../components/SlateSpotlight';
import WordRevealText from '../components/WordRevealText';
import KineticWord from '../components/KineticWord';
import { useSmoothScroll } from '../components/SmoothScrollProvider';

gsap.registerPlugin(useGSAP);

const PRODUCT_MODULES = [
  {
    index: '01',
    icon: CalendarCheck,
    title: 'Batch Roll Call',
    copy: 'Mark Present, Late, or Absent across an entire batch in seconds and spot attendance dips early.',
  },
  {
    index: '02',
    icon: IndianRupee,
    title: 'Monthly Fee Ledger',
    copy: 'Issue numbered TM-YYYY-XXXX PDF receipts and copy ready-to-send parent WhatsApp reminders.',
  },
  {
    index: '03',
    icon: Award,
    title: 'Marksheets & Ranks',
    copy: 'Calculate tie-aware class rankings automatically and compare student scores against batch averages.',
  },
];

const TEACHING_RHYTHM = [
  {
    step: 'Before Class',
    title: 'Check today’s timetable',
    copy: 'See every batch scheduled for today along with enrolled counts and classroom modes.',
  },
  {
    step: 'During Session',
    title: 'Tap roll call & share notes',
    copy: 'Log attendance once and attach homework PDFs or announcements directly to that batch.',
  },
  {
    step: 'Month Close',
    title: 'Reconcile fees & exam trends',
    copy: 'Clear partial balances with instant receipts and inspect multi-test progress curves.',
  },
];

export default function LoginPage({ onLoginSuccess, darkMode, onToggleTheme }) {
  const [email, setEmail] = useState('tutor@tuitionmaster.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pageRef = useRef(null);
  const { scrollTo } = useSmoothScroll();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.tm-hero-stagger', {
          y: 16,
          opacity: 0,
          duration: 0.55,
          delay: 0.16,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });

      return () => mm.revert();
    },
    { scope: pageRef }
  );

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
    <div ref={pageRef} className="min-h-screen bg-[var(--tm-surface)] text-[var(--tm-text)]">
      {/* Unified Frosted TuitionMaster Navigation Header */}
      <header className="saas-header-glass sticky top-0 z-30 flex h-[60px] items-center px-4 sm:px-8">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollTo('#top-hero')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[var(--tm-text)] text-[var(--tm-surface)]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display block text-[17px] font-semibold leading-none text-[var(--tm-text)]">
                TuitionMaster
              </span>
              <span className="text-[11px] text-[var(--tm-faint)]">Coaching Console</span>
            </div>
          </button>

          <nav
            aria-label="Page sections"
            className="hidden items-center gap-1 rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface)] p-1 md:flex"
          >
            <button
              type="button"
              onClick={() => scrollTo('#architecture')}
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--tm-muted)] transition hover:text-[var(--tm-text)]"
            >
              Architecture
            </button>
            <button
              type="button"
              onClick={() => scrollTo('#capabilities')}
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--tm-muted)] transition hover:text-[var(--tm-text)]"
            >
              Modules
            </button>
            <button
              type="button"
              onClick={() => scrollTo('#workflow')}
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--tm-muted)] transition hover:text-[var(--tm-text)]"
            >
              Daily Rhythm
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-muted)] transition hover:border-[var(--tm-border-strong)] hover:text-[var(--tm-text)]"
              title={darkMode ? 'Switch to Light Canvas' : 'Switch to Dark Tile Mode'}
              aria-label="Toggle color theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => scrollTo('#signin-desk')}
              className="btn-primary min-h-[38px] px-4 py-1.5 text-[13px]"
            >
              Open Console
            </button>
          </div>
        </div>

        <div className="tm-scroll-progress" aria-hidden="true">
          <div className="tm-scroll-progress-bar" />
        </div>
      </header>

      {/* Band 1: Clean White Hero Showcase + Sign-In Card */}
      <section
        id="top-hero"
        className="w-full bg-[var(--tm-surface)] px-4 py-12 sm:px-8 lg:py-20"
      >
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Hero Column with Word-by-Word Reveal + Kinetic Single Word */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--tm-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--tm-accent)]" />
              <span>Built for Independent Tutors &amp; Coaching Centers</span>
            </div>

            <div className="mt-4">
              <WordRevealText
                as="h1"
                text="One calm workspace for batch"
                className="font-display text-[38px] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--tm-text)] sm:text-[50px] lg:text-[54px]"
                stagger={0.075}
              />
              <div className="font-display mt-1 text-[38px] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-[50px] lg:text-[54px]">
                <KineticWord
                  words={['attendance.', 'receipts.', 'rankings.', 'batches.']}
                  intervalMs={2300}
                  className="text-[var(--tm-accent)]"
                />
              </div>
            </div>

            <p className="font-body-apple tm-hero-stagger mt-5 max-w-xl text-[var(--tm-muted)]">
              Keep every student roster, daily roll call, fee receipt, and test marksheet in sync—so
              administrative work never spills into teaching time.
            </p>

            <div className="tm-hero-stagger mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  fillDemo();
                  document.getElementById('login-email-input')?.focus();
                }}
                className="btn-primary text-[16px]"
              >
                Use Demo Account
              </button>
              <button
                type="button"
                onClick={() => scrollTo('#architecture')}
                className="btn-secondary inline-flex items-center gap-1 text-[16px]"
              >
                Inspect stack
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="tm-hero-stagger mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-[var(--tm-divider)] pt-6">
              <div>
                <p className="font-display text-xl font-semibold text-[var(--tm-text)]">6 Views</p>
                <p className="mt-0.5 text-xs text-[var(--tm-faint)]">Complete ledger</p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-[var(--tm-text)]">Ctrl + K</p>
                <p className="mt-0.5 text-xs text-[var(--tm-faint)]">Instant jump bar</p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-[var(--tm-text)]">PDF Ready</p>
                <p className="mt-0.5 text-xs text-[var(--tm-faint)]">Numbered receipts</p>
              </div>
            </div>
          </div>

          {/* Right Tutor Sign-In Card */}
          <div id="signin-desk" className="tm-hero-stagger lg:col-span-5">
            <div className="rounded-[18px] border border-[var(--tm-border)] bg-[var(--tm-surface)] p-6 sm:p-8">
              <h2 className="font-display text-[26px] font-semibold leading-[1.15] text-[var(--tm-text)]">
                Tutor Sign In
              </h2>
              <p className="mt-1.5 text-[14px] leading-[1.43] text-[var(--tm-faint)]">
                Open your local academy register and pick up right where your last class left off.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="saas-badge-danger rounded-[11px] px-4 py-3 text-sm font-normal">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-[var(--tm-muted)]">
                    Tutor Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--tm-faint)]" />
                    <input
                      id="login-email-input"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="saas-input w-full pl-10 pr-4 text-[15px]"
                      placeholder="tutor@tuitionmaster.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-[var(--tm-muted)]">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--tm-faint)]" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="saas-input w-full pl-10 pr-4 text-[15px]"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary mt-2 w-full text-[16px] disabled:opacity-60"
                >
                  {loading ? 'Opening Register...' : 'Sign In to Dashboard'}
                </button>
              </form>

              <div className="mt-6 rounded-[11px] border border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[var(--tm-text)]">
                    Pre-seeded Demo Tutor
                  </span>
                  <button
                    type="button"
                    onClick={fillDemo}
                    className="text-[12px] font-semibold text-[var(--tm-accent)] hover:underline"
                  >
                    Fill Demo
                  </button>
                </div>
                <p className="font-data mt-2 text-xs text-[var(--tm-muted)]">
                  Email:{' '}
                  <code className="font-mono-code text-[var(--tm-text)]">
                    tutor@tuitionmaster.com
                  </code>
                </p>
                <p className="font-data mt-0.5 text-xs text-[var(--tm-muted)]">
                  Password: <code className="font-mono-code text-[var(--tm-text)]">admin123</code>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Dark Gallery Section (#272729) with Interactive Isometric Diagram */}
      <section
        id="architecture"
        className="w-full bg-[#272729] px-4 py-16 text-white sm:px-8 lg:py-20"
      >
        <div className="mx-auto max-w-[980px] text-center">
          <h2 className="font-display text-[32px] font-semibold leading-[1.12] text-white sm:text-[40px]">
            Built around the real teaching hour.
          </h2>
          <p className="mt-3 text-[19px] font-normal leading-[1.4] text-[#cccccc] sm:text-[21px]">
            Inspect how daily attendance, billing ledgers, and test rankings connect.
          </p>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => scrollTo('#capabilities')}
              className="inline-flex items-center gap-1 text-[16px] text-[#2997ff] hover:underline"
            >
              See core modules
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mx-auto mt-10 max-w-xl text-left">
            <ClassroomIsometricFigure onDarkTile />
          </div>
        </div>
      </section>

      {/* Band 3: Parchment Modules + Teaching Rhythm */}
      <section
        id="capabilities"
        className="w-full bg-[var(--tm-bg)] px-4 py-16 sm:px-8 lg:py-20"
      >
        <div className="mx-auto max-w-[1200px]">
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[var(--tm-border)] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-accent)]">
                Core Modules
              </p>
              <h2 className="font-display mt-1 text-[30px] font-semibold leading-[1.15] text-[var(--tm-text)] sm:text-[36px]">
                Everything needed to run a batch cleanly.
              </h2>
            </div>
            <p className="text-sm text-[var(--tm-faint)]">
              Zero bloated menus—only tools tutors use every day.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRODUCT_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <SlateSpotlight
                  as="article"
                  key={mod.title}
                  className="saas-card saas-card-interactive p-6"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-6 w-6 text-[var(--tm-accent)]" />
                    <span className="font-mono-code text-xs font-semibold text-[var(--tm-faint)]">
                      {mod.index}
                    </span>
                  </div>
                  <h3 className="font-display mt-4 text-[21px] font-semibold leading-[1.2] text-[var(--tm-text)]">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.45] text-[var(--tm-muted)]">
                    {mod.copy}
                  </p>
                </SlateSpotlight>
              );
            })}
          </div>

          <div
            id="workflow"
            className="mt-12 rounded-[18px] border border-[var(--tm-border)] bg-[var(--tm-surface)] p-6 sm:p-8"
          >
            <h3 className="font-display text-[24px] font-semibold text-[var(--tm-text)]">
              Daily Classroom Rhythm
            </h3>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {TEACHING_RHYTHM.map((item) => (
                <div key={item.step} className="border-t border-[var(--tm-divider)] pt-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-accent)]">
                    {item.step}
                  </span>
                  <h4 className="font-display mt-1.5 text-[17px] font-semibold text-[var(--tm-text)]">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-[14px] leading-[1.45] text-[var(--tm-faint)]">
                    {item.copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TuitionMaster Footer */}
      <footer className="w-full border-t border-[var(--tm-border)] bg-[var(--tm-bg)] px-4 py-12 sm:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid grid-cols-1 gap-8 text-[12px] text-[var(--tm-muted)] sm:grid-cols-3">
            <div>
              <p className="text-[14px] font-semibold text-[var(--tm-text)]">TuitionMaster</p>
              <p className="mt-2 leading-relaxed text-[var(--tm-faint)]">
                Dedicated classroom operations workspace for independent coaching centers.
              </p>
            </div>
            <div>
              <p className="text-[14px] font-semibold text-[var(--tm-text)]">Workspace</p>
              <ul className="mt-2 space-y-1.5 text-[var(--tm-faint)]">
                <li>Students &amp; Batch Timetables</li>
                <li>Daily Roll Call &amp; Threshold Alerts</li>
                <li>Monthly Fee Ledger &amp; Printable Receipts</li>
                <li>Test Marks, Ranks &amp; Study Notices</li>
              </ul>
            </div>
            <div className="sm:text-right">
              <p className="text-[14px] font-semibold text-[var(--tm-text)]">Quick Jump</p>
              <div className="mt-2 flex flex-col gap-1.5 sm:items-end">
                <button
                  type="button"
                  onClick={() => scrollTo('#signin-desk')}
                  className="text-[var(--tm-accent)] hover:underline"
                >
                  Open Tutor Sign In
                </button>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="text-[var(--tm-accent)] hover:underline"
                >
                  Switch to {darkMode ? 'Light Parchment' : 'Dark Tile'} Mode
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-[var(--tm-border)] pt-5 text-[12px] text-[var(--tm-faint)]">
            TuitionMaster • Local Express + SQLite Ledger
          </div>
        </div>
      </footer>
    </div>
  );
}
