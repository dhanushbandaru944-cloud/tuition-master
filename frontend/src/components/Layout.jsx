import { useState } from 'react';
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
  Plus,
  Search,
  Sun,
  Users,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', shortLabel: 'Overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'students', shortLabel: 'Students', label: 'Students & Batches', icon: Users },
  { id: 'attendance', shortLabel: 'Attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'fees', shortLabel: 'Fees', label: 'Fees & Receipts', icon: IndianRupee },
  { id: 'tests', shortLabel: 'Tests', label: 'Test Scores', icon: Award },
  { id: 'notices', shortLabel: 'Notices', label: 'Materials & Notices', icon: BookOpen },
];

export default function Layout({
  activeTab,
  onSelectTab,
  user,
  onLogout,
  darkMode,
  onToggleTheme,
  onOpenCommandPalette,
  onQuickAddStudent,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  const handleNavClick = (id) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  const initials = (user?.name || 'Tutor')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="saas-canvas relative min-h-screen overflow-x-clip text-[var(--tm-text)]">
      {/* Desktop Sidebar */}
      <aside className="saas-sidebar fixed inset-y-0 left-0 z-30 hidden w-64 flex-col lg:flex">
        <div className="flex items-center justify-between border-b border-[var(--tm-border)] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[var(--tm-text)] text-[var(--tm-surface)]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold leading-none text-[var(--tm-text)]">
                TuitionMaster
              </h1>
              <p className="mt-1 text-[11px] font-normal text-[var(--tm-faint)]">
                Academy Console
              </p>
            </div>
          </div>
        </div>

        <div className="px-3.5 pt-3.5">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] px-3.5 text-xs text-[var(--tm-faint)] transition hover:border-[var(--tm-border-strong)] hover:text-[var(--tm-text)]"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--tm-accent)]" />
              Search…
            </span>
            <span className="tm-kbd shrink-0">Ctrl K</span>
          </button>
        </div>

        <div className="px-4 pt-5">
          <p className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
            Workspace
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative flex min-h-[42px] w-full items-center gap-3 rounded-[11px] px-3 py-2 text-sm transition ${
                  active
                    ? 'bg-[var(--tm-accent-soft)] font-semibold text-[var(--tm-accent)]'
                    : 'font-normal text-[var(--tm-muted)] hover:bg-[var(--tm-surface-subtle)] hover:text-[var(--tm-text)]'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    active ? 'text-[var(--tm-accent)]' : 'text-[var(--tm-faint)]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--tm-border)] p-3.5">
          <div className="mb-2.5 flex items-center justify-between rounded-[11px] border border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--tm-accent)] text-xs font-semibold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[var(--tm-text)]">
                  {user?.name || 'Tutor'}
                </p>
                <p className="truncate text-[11px] text-[var(--tm-faint)]">{user?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="ml-1 flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-muted)] transition hover:text-[var(--tm-text)]"
              title={darkMode ? 'Switch to Light Canvas' : 'Switch to Dark Tile Mode'}
              aria-label="Toggle color theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="btn-pearl flex w-full items-center justify-center gap-2 text-xs"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Frosted Sub-Nav Header */}
      <header className="saas-header-glass sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[var(--tm-text)] text-[var(--tm-surface)]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display block text-base font-semibold leading-none text-[var(--tm-text)]">
              TuitionMaster
            </span>
            <span className="text-[11px] text-[var(--tm-faint)]">{activeNav.label}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-muted)]"
            aria-label="Open quick jump search"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-muted)]"
            aria-label="Toggle color theme"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-text)]"
            aria-label="Open menu"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="saas-sidebar relative z-10 flex w-72 max-w-[85vw] flex-col p-4">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--tm-border)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[var(--tm-text)] text-[var(--tm-surface)]">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-lg font-semibold leading-none text-[var(--tm-text)]">
                    TuitionMaster
                  </p>
                  <p className="mt-1 text-xs text-[var(--tm-faint)]">{user?.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[var(--tm-faint)] hover:text-[var(--tm-text)]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-[11px] px-3.5 py-2.5 text-sm ${
                      active
                        ? 'bg-[var(--tm-accent-soft)] font-semibold text-[var(--tm-accent)]'
                        : 'text-[var(--tm-muted)] hover:bg-[var(--tm-surface-subtle)]'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--tm-border)] pt-4">
              <span className="text-xs text-[var(--tm-faint)]">
                {darkMode ? 'Dark Tile Mode' : 'Parchment Light'}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="btn-pearl inline-flex items-center gap-2 text-xs"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <main className="relative z-10 pb-24 lg:pb-10 lg:pl-64">
        {/* Desktop Apple Frosted Sub-Nav Bar (52px height) */}
        <header className="saas-header-glass no-print sticky top-0 z-20 hidden h-[54px] items-center justify-between gap-4 px-8 lg:flex">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-display text-[17px] font-semibold text-[var(--tm-text)]">
              {activeNav.label}
            </span>
          </div>

          {/* Apple Pill Search Input Trigger */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex h-[38px] w-full max-w-md items-center justify-between gap-3 rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface)] px-4 text-xs text-[var(--tm-faint)] transition hover:border-[var(--tm-border-strong)] hover:text-[var(--tm-text)]"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 text-[var(--tm-faint)]" />
              Search students, batches, or actions…
            </span>
            <span className="flex items-center gap-1">
              <span className="tm-kbd">Ctrl</span>
              <span className="tm-kbd">K</span>
            </span>
          </button>

          <div className="flex items-center gap-2.5">
            {onQuickAddStudent && (
              <button
                type="button"
                onClick={onQuickAddStudent}
                className="btn-primary inline-flex min-h-[36px] items-center gap-1.5 px-4 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Student
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-[36px] w-[36px] items-center justify-center rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-muted)] transition hover:border-[var(--tm-border-strong)] hover:text-[var(--tm-text)]"
              title={darkMode ? 'Switch to Light Canvas' : 'Switch to Dark Tile Mode'}
              aria-label="Toggle color theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="tm-scroll-progress" aria-hidden="true">
            <div className="tm-scroll-progress-bar" />
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>

        {/* Apple-Style Fine-Print Footer */}
        <footer className="no-print mx-auto mt-10 max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <div className="saas-divider flex flex-col justify-between gap-4 pt-6 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--tm-faint)]">
              <span className="font-semibold text-[var(--tm-muted)]">TuitionMaster</span>
              <span>•</span>
              <span>
                Press <span className="tm-kbd mx-0.5">Ctrl</span> +{' '}
                <span className="tm-kbd mx-0.5">K</span> to jump anywhere
              </span>
            </div>

            <nav aria-label="Footer quick navigation" className="flex flex-wrap gap-x-5 gap-y-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`min-h-[34px] text-xs transition ${
                    activeTab === item.id
                      ? 'font-semibold text-[var(--tm-accent)]'
                      : 'text-[var(--tm-faint)] hover:text-[var(--tm-accent)]'
                  }`}
                >
                  {item.shortLabel}
                </button>
              ))}
            </nav>
          </div>
        </footer>
      </main>

      {/* Mobile Frosted Bottom Tab Bar */}
      <nav
        aria-label="Primary Bottom Navigation"
        className="saas-tray no-print fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around px-1 py-1.5 lg:hidden"
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`relative flex min-h-[48px] flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1 text-[11px] transition active:scale-95 ${
                active ? 'font-semibold text-[var(--tm-accent)]' : 'text-[var(--tm-faint)]'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span className="leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
