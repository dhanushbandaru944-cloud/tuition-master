import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Clock,
  IndianRupee,
  Plus,
  Receipt,
  Users,
} from 'lucide-react';
import { api, formatCurrency, formatMonthLabel, formatTime12h } from '../lib/api';
import StudentFormModal from '../components/StudentFormModal';
import RecordPaymentModal from '../components/RecordPaymentModal';
import ReceiptModal from '../components/ReceiptModal';
import ScrollReveal from '../components/ScrollReveal';
import { ChalkDusterIcon, ChalkSticksIcon, ChalkUnderline } from '../components/ChalkMotifs';

export default function DashboardPage({ onNavigate, showToast }) {
  const [data, setData] = useState(null);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [recordPayOpen, setRecordPayOpen] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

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
        <div className="wood-frame h-40 animate-pulse rounded-xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="slate-stat-card h-32 animate-pulse" />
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
      {/* Wooden-Framed Blackboard Header Band */}
      <section className="wood-frame relative overflow-hidden rounded-xl p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold text-[#D4AF37]">
                <ChalkSticksIcon className="h-3.5 w-3.5" />
                {formatMonthLabel(data?.currentMonth)}
              </span>
              <span className="font-data text-xs text-[#B8C4B9]">
                {data?.todayWeekday}, {data?.todayDate}
              </span>
            </div>

            <h2 className="font-chalk mt-3 text-3xl leading-tight text-[#F4F1E6] sm:text-4xl">
              Dashboard Overview
            </h2>
            <ChalkUnderline className="mt-1 h-2 w-44" />
            <p className="mt-2 text-sm text-[#B8C4B9]">
              Daily classroom register, batch timings, fee ledger &amp; attendance notes.
            </p>
          </div>

          {/* Action Buttons (44px+ touch targets) */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setAddStudentOpen(true)}
              className="btn-brass inline-flex items-center gap-2 px-4 py-2.5 text-sm"
            >
              <Plus className="h-4 w-4" />
              + Add Student
            </button>

            <button
              type="button"
              onClick={() =>
                onNavigate('attendance', {
                  batchId: data?.todaysClasses?.[0]?.id || batches?.[0]?.id || '',
                  date: data?.todayDate,
                })
              }
              className="btn-chalk-outline inline-flex items-center gap-2 px-4 py-2.5 text-sm"
            >
              <CalendarCheck className="h-4 w-4 text-[#D4AF37]" />
              Mark Today&apos;s Attendance
            </button>

            <button
              type="button"
              onClick={() => setRecordPayOpen(true)}
              className="btn-mint inline-flex items-center gap-2 px-4 py-2.5 text-sm"
            >
              <IndianRupee className="h-4 w-4" />
              Record Fee Payment
            </button>
          </div>
        </div>
      </section>

      {/* 4 Pinned Slate Stat Cards */}
      <ScrollReveal>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="slate-stat-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-chalk text-lg text-[#B8C4B9]">Active Students</span>
              <Users className="h-4.5 w-4.5 text-[#D4AF37]" />
            </div>
            <p className="font-data mt-2 text-3xl font-extrabold text-[#F4F1E6]">
              {metrics.totalActiveStudents ?? 0}
            </p>
            <p className="chalk-divider font-data mt-3 pt-2 text-xs text-[#B8C4B9]">
              Across {batches.filter((b) => b.is_active).length} active batches
            </p>
          </div>

          <div className="slate-stat-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-chalk text-lg text-[#B8C4B9]">Today&apos;s Classes</span>
              <Clock className="h-4.5 w-4.5 text-[#D4AF37]" />
            </div>
            <p className="font-data mt-2 text-3xl font-extrabold text-[#D4AF37]">
              {metrics.todaysClassesCount ?? 0}
            </p>
            <p className="chalk-divider font-data mt-3 pt-2 text-xs text-[#B8C4B9]">
              Scheduled for {data?.todayWeekday}
            </p>
          </div>

          <div className="slate-stat-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-chalk text-lg text-[#B8C4B9]">Fees Collected</span>
              <IndianRupee className="h-4.5 w-4.5 text-[#8FD19E]" />
            </div>
            <p className="font-data mt-2 text-3xl font-extrabold text-[#8FD19E]">
              {formatCurrency(metrics.monthlyFeesCollected)}
            </p>
            <p className="chalk-divider font-data mt-3 pt-2 text-xs text-[#B8C4B9]">
              {collectionPct}% of {formatCurrency(metrics.monthlyExpectedFees)} expected
            </p>
          </div>

          <div className="slate-stat-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-chalk text-lg text-[#B8C4B9]">Pending Fee Dues</span>
              <AlertTriangle className="h-4.5 w-4.5 text-[#E8985E]" />
            </div>
            <p className="font-data mt-2 text-3xl font-extrabold text-[#E8985E]">
              {formatCurrency(metrics.pendingFeeDues)}
            </p>
            <p className="chalk-divider font-data mt-3 pt-2 text-xs text-[#B8C4B9]">
              {metrics.pendingStudentsCount ?? 0} students with partial/overdue fees
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Today's Class Schedule (Ruled margin motif) */}
        <ScrollReveal delay={40}>
          <section className="slate-card slate-card-interactive p-5">
            <div className="mb-4 flex items-center justify-between border-b border-dashed border-[rgba(244,241,230,0.3)] pb-3">
              <div>
                <h3 className="font-chalk text-2xl leading-none text-[#F4F1E6]">
                  Today&apos;s Class Schedule
                </h3>
                <p className="mt-1 text-xs text-[#B8C4B9]">
                  Batches meeting on {data?.todayWeekday}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('students', { subTab: 'batches' })}
                className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[#D4AF37] hover:underline"
              >
                All Batches <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {data?.todaysClasses?.length ? (
              <div className="ruled-schedule-row space-y-2.5 pl-3.5">
                {data.todaysClasses.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-[rgba(244,241,230,0.22)] bg-[#15251E]/65 px-3.5 py-3"
                  >
                    <div>
                      <p className="font-semibold text-[#F4F1E6]">{b.name}</p>
                      <p className="font-data mt-0.5 text-xs text-[#B8C4B9]">
                        {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)} • {b.room_or_mode} •{' '}
                        {b.active_students_count} students
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('attendance', { batchId: b.id, date: data?.todayDate })
                      }
                      className="btn-brass px-3.5 py-2 text-xs"
                    >
                      Mark Attendance
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-[rgba(244,241,230,0.25)] p-6 text-center text-sm text-[#B8C4B9]">
                <ChalkDusterIcon className="h-5 w-5 text-[#D4AF37]" />
                No batches scheduled for {data?.todayWeekday}.
              </div>
            )}
          </section>
        </ScrollReveal>

        {/* Recent Fee Payments */}
        <ScrollReveal delay={80}>
          <section className="slate-card slate-card-interactive p-5">
            <div className="mb-4 flex items-center justify-between border-b border-dashed border-[rgba(244,241,230,0.3)] pb-3">
              <div>
                <h3 className="font-chalk text-2xl leading-none text-[#F4F1E6]">
                  Recent Fee Payments
                </h3>
                <p className="mt-1 text-xs text-[#B8C4B9]">
                  Tap any receipt icon to view or print
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('fees')}
                className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[#D4AF37] hover:underline"
              >
                Fee Ledger <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {data?.recentPayments?.length ? (
              <div className="divide-y divide-dashed divide-[rgba(244,241,230,0.2)]">
                {data.recentPayments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F4F1E6]">
                        {p.student_name}
                      </p>
                      <p className="font-data text-xs text-[#B8C4B9]">
                        {p.receipt_number} • {p.payment_mode} • {p.payment_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-data text-sm font-bold text-[#8FD19E]">
                        {formatCurrency(p.amount_paid)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleViewReceipt(p.id)}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-dashed border-[rgba(244,241,230,0.28)] text-[#B8C4B9] transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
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
              <p className="rounded-lg border border-dashed border-[rgba(244,241,230,0.25)] p-6 text-center text-sm text-[#B8C4B9]">
                No payments recorded yet.
              </p>
            )}
          </section>
        </ScrollReveal>

        {/* Low Attendance Alerts */}
        <ScrollReveal delay={120}>
          <section className="slate-card slate-card-interactive p-5">
            <div className="mb-4 flex items-center justify-between border-b border-dashed border-[rgba(244,241,230,0.3)] pb-3">
              <div>
                <h3 className="font-chalk text-2xl leading-none text-[#F4F1E6]">
                  Low Attendance Alerts (&lt; 75%)
                </h3>
                <p className="mt-1 text-xs text-[#B8C4B9]">
                  Students needing follow-up this month
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('attendance', { showLowAttendance: true })}
                className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[#D4AF37] hover:underline"
              >
                View Report <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {data?.lowAttendanceStudents?.length ? (
              <div className="space-y-2.5">
                {data.lowAttendanceStudents.map((s) => (
                  <div
                    key={s.student_id}
                    className="flex items-center justify-between rounded-lg border border-dashed border-[#E8985E]/50 bg-[#E8985E]/10 px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F4F1E6]">{s.name}</p>
                      <p className="font-data text-xs text-[#B8C4B9]">
                        {s.batch_name || 'No Batch'} • {s.attended_classes}/{s.total_classes} classes
                      </p>
                    </div>
                    <span className="font-data rounded-full border border-[#E8985E]/60 bg-[#E8985E]/20 px-3 py-1 text-xs font-bold text-[#E8985E]">
                      {s.attendance_percentage}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[rgba(244,241,230,0.25)] p-6 text-center text-sm text-[#8FD19E]">
                All active students have 75%+ attendance this month.
              </p>
            )}
          </section>
        </ScrollReveal>

        {/* Latest Materials & Notices */}
        <ScrollReveal delay={160}>
          <section className="slate-card slate-card-interactive p-5">
            <div className="mb-4 flex items-center justify-between border-b border-dashed border-[rgba(244,241,230,0.3)] pb-3">
              <div>
                <h3 className="font-chalk text-2xl leading-none text-[#F4F1E6]">
                  Notice Board &amp; Notes
                </h3>
                <p className="mt-1 text-xs text-[#B8C4B9]">
                  Recent homework, PDFs &amp; announcements
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('notices')}
                className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[#D4AF37] hover:underline"
              >
                Open Board <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {data?.recentNotices?.length ? (
              <div className="space-y-2.5">
                {data.recentNotices.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-dashed border-[rgba(244,241,230,0.22)] bg-[#15251E]/60 px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#F4F1E6]">{n.title}</p>
                        <p className="font-data text-xs text-[#B8C4B9]">
                          {n.batch_name} • {n.category}
                          {n.due_date ? ` • Due ${n.due_date}` : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[rgba(244,241,230,0.25)] p-6 text-center text-sm text-[#B8C4B9]">
                No notices posted yet.
              </p>
            )}
          </section>
        </ScrollReveal>
      </div>

      {/* Quick Action Modals */}
      <StudentFormModal
        isOpen={addStudentOpen}
        onClose={() => setAddStudentOpen(false)}
        batches={batches}
        onSaved={() => {
          showToast?.('Student added to register!');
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
