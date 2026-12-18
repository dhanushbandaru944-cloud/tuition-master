import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Award,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { api, formatCurrency } from '../lib/api';

const PAGE_COMMANDS = [
  {
    id: 'nav-dashboard',
    group: 'Pages',
    title: 'Dashboard Overview',
    subtitle: 'KPIs, today schedule, dues & notices',
    tab: 'dashboard',
    icon: LayoutDashboard,
    shortcut: 'G D',
  },
  {
    id: 'nav-students',
    group: 'Pages',
    title: 'Students & Batches',
    subtitle: 'Roster, parent WhatsApp, schedules',
    tab: 'students',
    icon: Users,
    shortcut: 'G S',
  },
  {
    id: 'nav-attendance',
    group: 'Pages',
    title: 'Attendance Roll Call',
    subtitle: 'Mark daily Present / Late / Absent',
    tab: 'attendance',
    icon: CalendarCheck,
    shortcut: 'G A',
  },
  {
    id: 'nav-fees',
    group: 'Pages',
    title: 'Fees & Receipts',
    subtitle: 'Monthly ledger, receipts & WhatsApp reminders',
    tab: 'fees',
    icon: IndianRupee,
    shortcut: 'G F',
  },
  {
    id: 'nav-tests',
    group: 'Pages',
    title: 'Test Scores & Marksheet',
    subtitle: 'Enter marks, tie-aware ranks & trend chart',
    tab: 'tests',
    icon: Award,
    shortcut: 'G T',
  },
  {
    id: 'nav-notices',
    group: 'Pages',
    title: 'Study Materials & Notices',
    subtitle: 'Announcements, homework & PDF links',
    tab: 'notices',
    icon: BookOpen,
    shortcut: 'G N',
  },
];

/**
 * Raycast / HextaUI-inspired ⌘K Command Palette for instant SaaS navigation & entity lookup.
 */
export default function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onQuickAction,
  darkMode,
  onToggleTheme,
}) {
  const [query, setQuery] = useState('');
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setSelectedIndex(0);

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    let cancelled = false;
    setLoadingData(true);
    Promise.all([api.get('/students?status=active'), api.get('/batches')])
      .then(([sRes, bRes]) => {
        if (cancelled) return;
        setStudents(sRes.students || []);
        setBatches(bRes.batches || []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });

    return () => {
      cancelled = true;
      clearTimeout(focusTimer);
    };
  }, [isOpen]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    const quickActions = [
      {
        id: 'act-add-student',
        group: 'Quick Actions',
        title: 'Add New Student',
        subtitle: 'Open enrollment modal',
        icon: Plus,
        run: () => onQuickAction?.('add-student'),
      },
      {
        id: 'act-record-payment',
        group: 'Quick Actions',
        title: 'Record Fee Payment',
        subtitle: 'Open payment & receipt modal',
        icon: IndianRupee,
        run: () => onQuickAction?.('record-payment'),
      },
      {
        id: 'act-toggle-theme',
        group: 'Quick Actions',
        title: darkMode ? 'Switch to Light Parchment Canvas' : 'Switch to Dark Tile Mode',
        subtitle: 'Toggle Apple light/dark theme',
        icon: darkMode ? Sun : Moon,
        run: () => onToggleTheme?.(),
      },
      {
        id: 'act-scroll-top',
        group: 'Quick Actions',
        title: 'Scroll to Top',
        subtitle: 'Smoothly return to top of workspace',
        icon: ArrowUp,
        run: () => onQuickAction?.('scroll-top'),
      },
    ];

    const pageItems = PAGE_COMMANDS.map((p) => ({
      ...p,
      run: () => onNavigate?.(p.tab, null),
    }));

    const studentItems = students.map((s) => ({
      id: `student-${s.id}`,
      group: 'Students',
      title: s.name,
      subtitle: `${s.grade}${s.batch_name ? ` • ${s.batch_name}` : ''} • ${formatCurrency(s.monthly_fee)}/mo`,
      searchBlob: `${s.name} ${s.grade} ${s.batch_name || ''} ${s.parent_name || ''} ${s.school_college || ''}`.toLowerCase(),
      icon: GraduationCap,
      run: () => onNavigate?.('students', { subTab: 'students', studentId: s.id }),
    }));

    const batchItems = batches.map((b) => ({
      id: `batch-${b.id}`,
      group: 'Batches (Mark Attendance)',
      title: b.name,
      subtitle: `${b.subject} • ${b.active_students_count} active students`,
      searchBlob: `${b.name} ${b.subject} ${b.grade_level}`.toLowerCase(),
      icon: CalendarCheck,
      run: () => onNavigate?.('attendance', { batchId: b.id }),
    }));

    const filterFn = (item) => {
      if (!q) return true;
      const hay = `${item.title} ${item.subtitle} ${item.searchBlob || ''}`.toLowerCase();
      return hay.includes(q);
    };

    return [
      ...pageItems.filter(filterFn),
      ...quickActions.filter(filterFn),
      ...studentItems.filter(filterFn).slice(0, q ? 8 : 4),
      ...batchItems.filter(filterFn).slice(0, q ? 6 : 3),
    ];
  }, [query, students, batches, darkMode, onNavigate, onQuickAction, onToggleTheme]);

  useEffect(() => {
    setSelectedIndex((prev) => {
      if (items.length === 0) return 0;
      return Math.min(prev, items.length - 1);
    });
  }, [items.length]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault();
        items[selectedIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, items, selectedIndex, onClose]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector(`[data-cmd-index="${selectedIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  if (!isOpen) return null;

  const groupedSections = [];
  const seenGroups = new Map();
  items.forEach((item, idx) => {
    if (!seenGroups.has(item.group)) {
      const section = { group: item.group, entries: [] };
      seenGroups.set(item.group, section);
      groupedSections.push(section);
    }
    seenGroups.get(item.group).entries.push({ ...item, flatIndex: idx });
  });

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
    >
      <div
        className="saas-card animate-modal-in w-full max-w-xl overflow-hidden text-[var(--tm-text)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] px-4 py-3.5">
          <Search className="h-4.5 w-4.5 shrink-0 text-[var(--tm-accent)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search students, batches, or jump to any view..."
            className="w-full bg-transparent text-sm text-[var(--tm-text)] placeholder-[var(--tm-faint)] outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-[var(--tm-border)] text-[var(--tm-muted)] hover:bg-[var(--tm-surface-elevated)] hover:text-[var(--tm-text)]"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={listRef} data-lenis-prevent className="max-h-[58vh] overflow-y-auto p-2.5">
          {items.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--tm-muted)]">
              {loadingData ? 'Searching workspace...' : `No matches found for "${query}".`}
            </div>
          ) : (
            groupedSections.map((section) => (
              <div key={section.group} className="mb-3 last:mb-0">
                <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
                  {section.group}
                </p>
                <div className="space-y-1">
                  {section.entries.map((entry) => {
                    const Icon = entry.icon;
                    const active = entry.flatIndex === selectedIndex;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        data-cmd-index={entry.flatIndex}
                        onMouseEnter={() => setSelectedIndex(entry.flatIndex)}
                        onClick={() => {
                          entry.run();
                          onClose();
                        }}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${
                          active
                            ? 'border border-[var(--tm-accent-border)] bg-[var(--tm-accent-soft)] text-[var(--tm-text)]'
                            : 'border border-transparent text-[var(--tm-muted)] hover:bg-[var(--tm-surface-elevated)]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                              active
                                ? 'border-[var(--tm-accent-border)] bg-[var(--tm-accent)] text-white'
                                : 'border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] text-[var(--tm-muted)]'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[var(--tm-text)]">
                              {entry.title}
                            </p>
                            <p className="truncate text-xs text-[var(--tm-muted)]">{entry.subtitle}</p>
                          </div>
                        </div>

                        {entry.shortcut && <span className="tm-kbd shrink-0">{entry.shortcut}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] px-4 py-2.5 text-[11px] text-[var(--tm-muted)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="tm-kbd">↑</span>
              <span className="tm-kbd">↓</span> Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="tm-kbd">↵</span> Open
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <span className="tm-kbd">Esc</span> Close
          </span>
        </div>
      </div>
    </div>
  );
}
