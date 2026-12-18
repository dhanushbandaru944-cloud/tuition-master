import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { ChalkDusterIcon, ChalkSticksIcon } from './ChalkMotifs';

const NAV_ITEMS = [
  { id: 'dashboard', shortLabel: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', shortLabel: 'Students', label: 'Students & Batches', icon: Users },
  { id: 'attendance', shortLabel: 'Attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'fees', shortLabel: 'Fees', label: 'Fees & Receipts', icon: IndianRupee },
  { id: 'tests', shortLabel: 'Test', label: 'Test Scores', icon: Award },
  { id: 'notices', shortLabel: 'Notices', label: 'Materials & Notices', icon: BookOpen },
];

const AMBIENT_MOTES = [
  { left: '8%', top: '18%', size: 3, delay: '0s' },
  { left: '22%', top: '65%', size: 2, delay: '1.8s' },
  { left: '38%', top: '28%', size: 2.5, delay: '3.2s' },
  { left: '54%', top: '76%', size: 3, delay: '0.9s' },
  { left: '72%', top: '22%', size: 2, delay: '2.5s' },
  { left: '86%', top: '58%', size: 2.8, delay: '4.1s' },
  { left: '64%', top: '42%', size: 2, delay: '1.2s' },
  { left: '15%', top: '82%', size: 2.2, delay: '3.6s' },
];

export default function Layout({
  activeTab,
  onSelectTab,
  user,
  onLogout,
  eveningSlate,
  onToggleShade,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = null;
    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          setParallaxY(Math.min(64, window.scrollY * 0.14));
          rafId = null;
        });
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleNavClick = (id) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="chalkboard-bg relative min-h-screen overflow-x-clip text-[#F4F1E6]">
      {/* Subtle SVG noise grain overlay */}
      <div
        className="chalkboard-grain pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />

      {/* Layered parallax chalk smudges */}
      <div
        className="chalk-smudge-layer pointer-events-none fixed inset-0 z-0"
        style={{ transform: `translate3d(0, ${-parallaxY}px, 0)` }}
        aria-hidden="true"
      />

      {/* Idle ambient chalk-dust drift motes */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {AMBIENT_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="ambient-chalk-mote absolute rounded-full bg-[#F4F1E6]"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              animationDelay: m.delay,
            }}
          />
        ))}
      </div>

      {/* Desktop Teak-Framed Sidebar */}
      <aside className="wood-sidebar fixed inset-y-0 left-0 z-30 hidden w-64 flex-col lg:flex">
        <div className="flex items-center gap-3 border-b border-dashed border-[rgba(244,241,230,0.28)] px-5 py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-[#7C4D2B] bg-[#D4AF37] text-[#16261F] shadow-sm">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-chalk text-2xl leading-none text-[#F4F1E6]">Tuition Master</h1>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#B8C4B9]">
              <ChalkSticksIcon className="h-3.5 w-3.5 text-[#D4AF37]" />
              Class Register
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'border border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#D4AF37]'
                    : 'border border-transparent text-[#B8C4B9] hover:border-dashed hover:border-[rgba(244,241,230,0.28)] hover:bg-white/5 hover:text-[#F4F1E6]'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 shrink-0 ${active ? 'text-[#D4AF37]' : ''}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-dashed border-[rgba(244,241,230,0.28)] p-4">
          <div className="mb-3 flex items-center justify-between rounded-lg border border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E]/80 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#F4F1E6]">
                {user?.name || 'Tutor'}
              </p>
              <p className="truncate text-xs text-[#B8C4B9]">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={onToggleShade}
              className="ml-2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-dashed border-[rgba(244,241,230,0.3)] text-[#F4F1E6] transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
              title={eveningSlate ? 'Classic slate green' : 'Deep evening slate'}
              aria-label="Toggle chalkboard shade"
            >
              {eveningSlate ? (
                <Sun className="h-4 w-4 text-[#D4AF37]" />
              ) : (
                <Moon className="h-4 w-4 text-[#B8C4B9]" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="btn-chalk-outline flex w-full items-center justify-center gap-2 px-3 py-2 text-sm text-[#E8985E]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Wooden-Framed Top Header Bar */}
      <header className="wood-header-bar sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#7C4D2B] bg-[#D4AF37] text-[#16261F]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="font-chalk block text-xl leading-none text-[#F4F1E6]">
              Tuition Master
            </span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-[#B8C4B9]">
              Classroom Slate
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleShade}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-dashed border-[rgba(244,241,230,0.35)] text-[#F4F1E6] active:scale-95"
            aria-label="Toggle chalkboard shade"
          >
            {eveningSlate ? (
              <Sun className="h-5 w-5 text-[#D4AF37]" />
            ) : (
              <Moon className="h-5 w-5 text-[#B8C4B9]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-dashed border-[rgba(244,241,230,0.35)] text-[#F4F1E6] active:scale-95"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Classroom Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="wood-sidebar relative z-10 flex w-72 max-w-[85vw] flex-col p-4">
            <div className="mb-4 flex items-center justify-between border-b border-dashed border-[rgba(244,241,230,0.28)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#7C4D2B] bg-[#D4AF37] text-[#16261F]">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-chalk text-xl leading-none text-[#F4F1E6]">Tuition Master</p>
                  <p className="mt-1 text-xs text-[#B8C4B9]">{user?.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#B8C4B9] hover:text-[#F4F1E6]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? 'border border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#D4AF37]'
                        : 'text-[#B8C4B9] hover:bg-white/5 hover:text-[#F4F1E6]'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 flex items-center justify-between border-t border-dashed border-[rgba(244,241,230,0.28)] pt-4">
              <span className="flex items-center gap-1.5 text-xs text-[#B8C4B9]">
                <ChalkDusterIcon className="h-4 w-4 text-[#D4AF37]" />
                Chalk Tray
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="btn-chalk-outline inline-flex items-center gap-2 px-4 py-2 text-xs text-[#E8985E]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="relative z-10 pb-24 lg:pb-12 lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">{children}</div>
      </main>

      {/* Mobile Wooden Chalk Tray Bottom Navigation (Dashboard, Students, Attendance, Fees, Test) */}
      <nav
        aria-label="Primary Bottom Navigation"
        className="wood-tray no-print fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around px-1 py-1.5 lg:hidden"
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`relative flex min-h-[48px] flex-1 flex-col items-center justify-center gap-1 rounded-md px-1 py-1 text-[11px] font-semibold transition active:scale-95 ${
                active ? 'text-[#D4AF37]' : 'text-[#B8C4B9] hover:text-[#F4F1E6]'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span className="leading-none">{item.shortLabel}</span>
              {active && (
                <span
                  className="chalk-tray-underline absolute bottom-0.5 h-[3px] w-9 rounded-full bg-[#D4AF37]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
