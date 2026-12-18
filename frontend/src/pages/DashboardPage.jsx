import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Clock,
  IndianRupee,
  Plus,
  Receipt,
  Sparkles,
  Users,
} from 'lucide-react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { api, formatCurrency, formatMonthLabel, formatTime12h } from '../lib/api';
import StudentFormModal from '../components/StudentFormModal';
import RecordPaymentModal from '../components/RecordPaymentModal';
import ReceiptModal from '../components/ReceiptModal';
import ScrollReveal from '../components/ScrollReveal';
import SlateSpotlight from '../components/SlateSpotlight';
import AnimatedNumber from '../components/AnimatedNumber';
import WordRevealText from '../components/WordRevealText';

gsap.registerPlugin(useGSAP);

function getGreetingPrefix() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

function getBatchSessionStatus(startTime, endTime) {
  if (!startTime || !endTime) return null;
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (hhmm >= startTime && hhmm <= endTime) {
    return { label: 'In Session', cls: 'saas-badge-success' };
  }
  if (hhmm < startTime) {
    return { label: 'Upcoming', cls: 'saas-badge-accent' };
  }
  return { label: 'Completed', cls: 'border border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-faint)]' };
}

export default function DashboardPage({ user, onNavigate, showToast }) {
  const [data, setData] = useState(null);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [recordPayOpen, setRecordPayOpen] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const kpiGridRef = useRef(null);

  useGSAP(
    () => {
      if (!data) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.tm-kpi-card', {
          y: 14,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      });
      return () => mm.revert();
    },
    { scope: kpiGridRef, dependencies: [Boolean(data)] }
  );

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, batchesRes, studentsRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/batches'),
        api.get('/students?status=active'),
      ]);
      setData(dashRes);
      setBatches(batchesRes.batches || []);
      setStudents(studentsRes.students || []);
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleViewReceipt = async (paymentId) => {
    try {
      const res = await api.get(`/fees/payments/${paymentId}/receipt`);
      setReceiptData(res.receipt);
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="saas-card h-40 animate-pulse" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="saas-stat-card h-32 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const collectionPct =
    metrics.monthlyExpectedFees > 0
      ? Math.round((metrics.monthlyFeesCollected / metrics.monthlyExpectedFees) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <section className="saas-card relative overflow-hidden">
        <div className="flex flex-col justify-between gap-5 p-6 sm:p-7 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="saas-badge-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" />
                {formatMonthLabel(data?.currentMonth)}
              </span>
              <span className="font-data text-xs font-normal text-[var(--tm-faint)]">
                {data?.todayWeekday}, {data?.todayDate}
              </span>
            </div>

            <WordRevealText
              as="h2"
              text={`${getGreetingPrefix()}, ${user?.name?.split(' ')[0] || 'Tutor'}.`}
              className="font-display mt-3 text-[34px] font-semibold leading-[1.15] text-[var(--tm-text)] sm:text-[40px]"
              stagger={0.07}
            />
            <p className="mt-1.5 text-[15px] text-[var(--tm-muted)]">
              Live snapshot of active enrollments, today&apos;s batch timetable, collections, and
              attendance health.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setAddStudentOpen(true)}
              className="btn-primary inline-flex items-center gap-2 text-sm"
            >
              <Plus className="h-4 w-4" />
              Add Student
            </button>

            <button
              type="button"
              onClick={() =>
                onNavigate('attendance', {
                  batchId: data?.todaysClasses?.[0]?.id || batches?.[0]?.id || '',
                  date: data?.todayDate,
                })
              }
              className="btn-secondary inline-flex items-center gap-2 text-sm"
            >
              <CalendarCheck className="h-4 w-4" />
              Mark Attendance
            </button>

            <button
              type="button"
              onClick={() => setRecordPayOpen(true)}
              className="btn-dark-utility inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
            >
              <IndianRupee className="h-4 w-4" />
              Record Payment
            </button>
          </div>
        </div>
      </section>

      {/* 4 Apple Utility KPI Cards */}
      <div ref={kpiGridRef} className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <SlateSpotlight className="tm-kpi-card saas-stat-card p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
              Active Students
            </span>
            <Users className="h-4.5 w-4.5 text-[var(--tm-accent)]" />
          </div>
          <p className="font-data mt-3 text-3xl font-semibold text-[var(--tm-text)]">
            <AnimatedNumber value={metrics.totalActiveStudents ?? 0} />
          </p>
          <p className="saas-divider font-data mt-3 pt-2.5 text-xs text-[var(--tm-faint)]">
            Across {batches.filter((b) => b.is_active).length} active batches
          </p>
        </SlateSpotlight>

        <SlateSpotlight className="tm-kpi-card saas-stat-card p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
              Today&apos;s Classes
            </span>
            <Clock className="h-4.5 w-4.5 text-[var(--tm-accent)]" />
          </div>
          <p className="font-data mt-3 text-3xl font-semibold text-[var(--tm-text)]">
            <AnimatedNumber value={metrics.todaysClassesCount ?? 0} />
          </p>
          <p className="saas-divider font-data mt-3 pt-2.5 text-xs text-[var(--tm-faint)]">
            Scheduled for {data?.todayWeekday}
          </p>
        </SlateSpotlight>

        <SlateSpotlight className="tm-kpi-card saas-stat-card p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
              Fees Collected
            </span>
            <IndianRupee className="h-4.5 w-4.5 text-[var(--tm-accent)]" />
          </div>
          <p className="font-data mt-3 text-3xl font-semibold text-[var(--tm-text)]">
            <AnimatedNumber
              value={metrics.monthlyFeesCollected ?? 0}
              formatter={(v) => formatCurrency(Math.round(v))}
            />
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--tm-divider)]">
            <div
              className="h-full rounded-full bg-[var(--tm-accent)] transition-all duration-700"
              style={{ width: `${Math.min(100, collectionPct)}%` }}
            />
          </div>
          <p className="font-data mt-2 text-xs text-[var(--tm-faint)]">
            {collectionPct}% of {formatCurrency(metrics.monthlyExpectedFees)} expected
          </p>
        </SlateSpotlight>

        <SlateSpotlight className="tm-kpi-card saas-stat-card p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
              Pending Fee Dues
            </span>
            <AlertTriangle className="h-4.5 w-4.5 text-[var(--tm-warning)]" />
          </div>
          <p className="font-data mt-3 text-3xl font-semibold text-[var(--tm-text)]">
            <AnimatedNumber
              value={metrics.pendingFeeDues ?? 0}
              formatter={(v) => formatCurrency(Math.round(v))}
            />
          </p>
          <p className="saas-divider font-data mt-3 pt-2.5 text-xs text-[var(--tm-faint)]">
            {metrics.pendingStudentsCount ?? 0} students with partial/overdue fees
          </p>
        </SlateSpotlight>
      </div>

      {/* Main Content Bento Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Today's Class Schedule */}
        <ScrollReveal delay={40}>
          <SlateSpotlight as="section" className="saas-card saas-card-interactive p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--tm-border)] pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--tm-text)]">
                  Today&apos;s Class Schedule
                </h3>
                <p className="mt-0.5 text-xs text-[var(--tm-muted)]">
                  Batches running on {data?.todayWeekday}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('students', { subTab: 'batches' })}
                className="inline-flex min-h-[38px] items-center gap-1 px-2 text-xs font-semibold text-[var(--tm-accent)] hover:underline"
              >
                All Batches <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {data?.todaysClasses?.length ? (
              <div className="space-y-2.5">
                {data.todaysClasses.map((b) => {
                  const status = getBatchSessionStatus(b.start_time, b.end_time);
                  return (
                    <div
                      key={b.id}
                      className="saas-subcard flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-[var(--tm-text)]">{b.name}</p>
                          {status && (
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${status.cls}`}
                            >
                              {status.label}
                            </span>
                          )}
                        </div>
                        <p className="font-data mt-0.5 text-xs text-[var(--tm-muted)]">
                          {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)} •{' '}
                          {b.room_or_mode} • {b.active_students_count} students
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('attendance', { batchId: b.id, date: data?.todayDate })
                        }
                        className="btn-primary min-h-[36px] px-3.5 py-1.5 text-xs"
                      >
                        Take Roll Call
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="saas-subcard flex flex-col items-center gap-2 p-6 text-center text-sm text-[var(--tm-muted)]">
                <Clock className="h-5 w-5 text-[var(--tm-accent)]" />
                No batches scheduled for {data?.todayWeekday}.
              </div>
            )}
          </SlateSpotlight>
        </ScrollReveal>

        {/* Recent Fee Payments */}
        <ScrollReveal delay={80}>
          <SlateSpotlight as="section" className="saas-card saas-card-interactive p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--tm-border)] pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--tm-text)]">
                  Recent Fee Payments
                </h3>
                <p className="mt-0.5 text-xs text-[var(--tm-muted)]">
                  Click any receipt icon to preview or print PDF
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('fees')}
                className="inline-flex min-h-[38px] items-center gap-1 px-2 text-xs font-semibold text-[var(--tm-accent)] hover:underline"
              >
                Fee Ledger <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {data?.recentPayments?.length ? (
              <div className="divide-y divide-[var(--tm-divider)]">
                {data.recentPayments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--tm-text)]">
                        {p.student_name}
                      </p>
                      <p className="font-data text-xs text-[var(--tm-muted)]">
                        <span className="font-mono-code text-[var(--tm-accent)]">
                          {p.receipt_number}
                        </span>{' '}
                        • {p.payment_mode} • {p.payment_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-data text-sm font-bold text-[var(--tm-success)]">
                        {formatCurrency(p.amount_paid)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleViewReceipt(p.id)}
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] text-[var(--tm-muted)] transition hover:border-[var(--tm-accent-border)] hover:text-[var(--tm-accent)]"
                        title="View Receipt"
                        aria-label={`View receipt ${p.receipt_number}`}
                      >
                        <Receipt className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="saas-subcard p-6 text-center text-sm text-[var(--tm-muted)]">
                No payments recorded yet.
              </p>
            )}
          </SlateSpotlight>
        </ScrollReveal>

        {/* Low Attendance Alerts */}
        <ScrollReveal delay={120}>
          <SlateSpotlight as="section" className="saas-card saas-card-interactive p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--tm-border)] pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--tm-text)]">
                  Low Attendance Alerts (&lt; 75%)
                </h3>
                <p className="mt-0.5 text-xs text-[var(--tm-muted)]">
                  Learners needing follow-up this month
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('attendance', { showLowAttendance: true })}
                className="inline-flex min-h-[38px] items-center gap-1 px-2 text-xs font-semibold text-[var(--tm-accent)] hover:underline"
              >
                View Report <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {data?.lowAttendanceStudents?.length ? (
              <div className="space-y-2.5">
                {data.lowAttendanceStudents.map((s) => (
                  <div
                    key={s.student_id}
                    className="saas-badge-warning flex items-center justify-between rounded-xl px-4 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--tm-text)]">{s.name}</p>
                      <p className="font-data text-xs text-[var(--tm-muted)]">
                        {s.batch_name || 'No Batch'} • {s.attended_classes}/{s.total_classes} classes
                      </p>
                    </div>
                    <span className="font-data rounded-full border border-[var(--tm-warning-border)] bg-[var(--tm-surface)] px-3 py-1 text-xs font-bold text-[var(--tm-warning)]">
                      {s.attendance_percentage}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="saas-subcard p-6 text-center text-sm font-medium text-[var(--tm-success)]">
                All active students have 75%+ attendance this month.
              </p>
            )}
          </SlateSpotlight>
        </ScrollReveal>

        {/* Latest Materials & Notices */}
        <ScrollReveal delay={160}>
          <SlateSpotlight as="section" className="saas-card saas-card-interactive p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--tm-border)] pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--tm-text)]">
                  Notice Board &amp; Notes
                </h3>
                <p className="mt-0.5 text-xs text-[var(--tm-muted)]">
                  Recent homework, PDFs &amp; batch updates
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('notices')}
                className="inline-flex min-h-[38px] items-center gap-1 px-2 text-xs font-semibold text-[var(--tm-accent)] hover:underline"
              >
                Open Board <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {data?.recentNotices?.length ? (
              <div className="space-y-2.5">
                {data.recentNotices.map((n) => (
                  <div
                    key={n.id}
                    className="saas-subcard flex items-start justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tm-accent)]" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--tm-text)]">
                          {n.title}
                        </p>
                        <p className="font-data text-xs text-[var(--tm-muted)]">
                          {n.batch_name} • {n.category}
                          {n.due_date ? ` • Due ${n.due_date}` : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="saas-subcard p-6 text-center text-sm text-[var(--tm-muted)]">
                No notices posted yet.
              </p>
            )}
          </SlateSpotlight>
        </ScrollReveal>
      </div>

      {/* Quick Action Modals */}
      <StudentFormModal
        isOpen={addStudentOpen}
        onClose={() => setAddStudentOpen(false)}
        batches={batches}
        onSaved={() => {
          showToast?.('Student added to workspace!');
          loadDashboard();
        }}
      />

      <RecordPaymentModal
        isOpen={recordPayOpen}
        onClose={() => setRecordPayOpen(false)}
        students={students}
        defaultMonth={data?.currentMonth}
        onRecorded={(payment) => {
          showToast?.(`Payment recorded (${payment.receipt_number})!`);
          loadDashboard();
          handleViewReceipt(payment.id);
        }}
      />

      <ReceiptModal receipt={receiptData} onClose={() => setReceiptData(null)} />
    </div>
  );
}
