import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  IndianRupee,
  MessageCircle,
  Plus,
  Receipt,
  Trash2,
} from 'lucide-react';
import {
  api,
  buildWhatsAppReminder,
  formatCurrency,
  formatMonthLabel,
  getCurrentMonth,
} from '../lib/api';
import RecordPaymentModal from '../components/RecordPaymentModal';
import ReceiptModal from '../components/ReceiptModal';
import ScrollReveal from '../components/ScrollReveal';
import SlateSpotlight from '../components/SlateSpotlight';
import AnimatedNumber from '../components/AnimatedNumber';

const STATUS_STYLES = {
  Paid: 'saas-badge-success',
  Partial: 'saas-badge-warning',
  Overdue: 'saas-badge-danger',
};

export default function FeesPage({ showToast }) {
  const [month, setMonth] = useState(getCurrentMonth());
  const [batchId, setBatchId] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [batches, setBatches] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [totals, setTotals] = useState({
    expected: 0,
    collected: 0,
    pending: 0,
    paidCount: 0,
    partialCount: 0,
    overdueCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedStudentForPay, setSelectedStudentForPay] = useState(null);
  const [receiptData, setReceiptData] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const loadMeta = useCallback(async () => {
    try {
      const [bRes, sRes] = await Promise.all([
        api.get('/batches'),
        api.get('/students?status=active'),
      ]);
      setBatches(bRes.batches || []);
      setAllStudents(sRes.students || []);
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  }, [showToast]);

  const loadFeeSummary = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ month, batchId, status: statusFilter });
      const res = await api.get(`/fees/summary?${params.toString()}`);
      setRecords(res.records || []);
      setTotals(
        res.totals || {
          expected: 0,
          collected: 0,
          pending: 0,
          paidCount: 0,
          partialCount: 0,
          overdueCount: 0,
        }
      );
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [month, batchId, statusFilter, showToast]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    loadFeeSummary();
  }, [loadFeeSummary]);

  const openReceipt = async (paymentId) => {
    try {
      const res = await api.get(`/fees/payments/${paymentId}/receipt`);
      setReceiptData(res.receipt);
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  };

  const handleDeletePayment = async (payment) => {
    if (
      !window.confirm(
        `Delete payment ${payment.receipt_number} (${formatCurrency(payment.amount_paid)})?`
      )
    ) {
      return;
    }
    try {
      await api.del(`/fees/payments/${payment.id}`);
      showToast?.('Payment record removed.');
      loadFeeSummary();
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  };

  const handleCopyReminder = async (record) => {
    const msg = buildWhatsAppReminder(record);
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedId(record.student_id);
      showToast?.(`WhatsApp reminder copied for ${record.parent_name}!`);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      showToast?.(msg);
    }
  };

  const getWhatsAppUrl = (record) => {
    const cleanPhone = String(record.parent_phone || '').replace(/[^\d]/g, '');
    const msg = encodeURIComponent(buildWhatsAppReminder(record));
    return `https://wa.me/${cleanPhone}?text=${msg}`;
  };

  const collectedPct =
    totals.expected > 0 ? Math.round((totals.collected / totals.expected) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--tm-border)] pb-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl font-bold text-[var(--tm-text)]">
            Fee Ledger &amp; Receipts
          </h2>
          <p className="mt-1 text-sm text-[var(--tm-muted)]">
            Monthly tuition status ({formatMonthLabel(month)}), printable receipts, and WhatsApp
            reminders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedStudentForPay(null);
            setPayModalOpen(true);
          }}
          className="btn-success inline-flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          <Plus className="h-4 w-4" />
          Record Fee Payment
        </button>
      </div>

      {/* Summary Strip */}
      <ScrollReveal>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SlateSpotlight className="saas-stat-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-muted)]">
              Expected ({formatMonthLabel(month)})
            </p>
            <p className="font-data mt-2 text-2xl font-extrabold text-[var(--tm-text)]">
              <AnimatedNumber
                value={totals.expected}
                formatter={(v) => formatCurrency(Math.round(v))}
              />
            </p>
            <p className="font-data mt-1.5 text-xs text-[var(--tm-muted)]">
              {totals.paidCount} Paid • {totals.partialCount} Partial • {totals.overdueCount}{' '}
              Overdue
            </p>
          </SlateSpotlight>

          <SlateSpotlight className="saas-stat-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
              Fees Collected
            </p>
            <p className="font-data mt-2 text-2xl font-semibold text-[var(--tm-text)]">
              <AnimatedNumber
                value={totals.collected}
                formatter={(v) => formatCurrency(Math.round(v))}
              />
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--tm-divider)]">
              <div
                className="h-full rounded-full bg-[var(--tm-accent)] transition-all duration-700"
                style={{ width: `${Math.min(100, collectedPct)}%` }}
              />
            </div>
            <p className="font-data mt-1.5 text-xs text-[var(--tm-faint)]">
              {collectedPct}% collected
            </p>
          </SlateSpotlight>

          <SlateSpotlight className="saas-stat-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-muted)]">
              Pending Fee Dues
            </p>
            <p className="font-data mt-2 text-2xl font-extrabold text-[var(--tm-warning)]">
              <AnimatedNumber
                value={totals.pending}
                formatter={(v) => formatCurrency(Math.round(v))}
              />
            </p>
            <p className="font-data mt-1.5 text-xs text-[var(--tm-muted)]">
              Across {totals.partialCount + totals.overdueCount} students
            </p>
          </SlateSpotlight>
        </div>
      </ScrollReveal>

      {/* Filters */}
      <ScrollReveal delay={40}>
        <div className="saas-card flex flex-wrap items-center gap-3 p-4">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="saas-input font-data px-3 text-sm"
          />

          <select
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="saas-input px-3 text-sm"
          >
            <option value="all">All Batches</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-1.5">
            {['all', 'Paid', 'Partial', 'Overdue'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  statusFilter === st
                    ? 'bg-[#0066cc] text-white'
                    : 'border border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-muted)] hover:text-[var(--tm-text)]'
                }`}
              >
                {st === 'all' ? 'All Statuses' : st}
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* Fee Ledger Table */}
      <ScrollReveal delay={80}>
        <div className="saas-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="font-data w-full text-left text-sm">
              <thead className="border-b border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] text-[11px] font-semibold uppercase tracking-wider text-[var(--tm-muted)]">
                <tr>
                  <th className="px-4 py-3.5">Student &amp; Batch</th>
                  <th className="px-4 py-3.5">Monthly Fee</th>
                  <th className="px-4 py-3.5">Paid / Balance</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Receipts</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tm-divider)]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[var(--tm-muted)]">
                      Loading fee ledger...
                    </td>
                  </tr>
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[var(--tm-muted)]">
                      No student fee records match your filters.
                    </td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr
                      key={r.student_id}
                      className="transition hover:bg-[var(--tm-surface-elevated)]/60"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[var(--tm-text)]">{r.name}</p>
                        <p className="text-xs text-[var(--tm-muted)]">
                          {r.batch_name || 'No Batch'} • Parent: {r.parent_name} ({r.parent_phone})
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[var(--tm-text)]">
                        {formatCurrency(r.monthly_fee)}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[var(--tm-success)]">
                          Paid: {formatCurrency(r.total_paid)}
                        </p>
                        {r.balance > 0 && (
                          <p className="text-xs font-semibold text-[var(--tm-warning)]">
                            Due: {formatCurrency(r.balance)}
                          </p>
                        )}
                        <div className="mt-1.5 h-1 w-24 overflow-hidden rounded-full bg-[var(--tm-divider)]">
                          <div
                            className="h-full rounded-full bg-[var(--tm-accent)]"
                            style={{
                              width: `${Math.min(
                                100,
                                r.monthly_fee > 0
                                  ? Math.round((r.total_paid / r.monthly_fee) * 100)
                                  : 0
                              )}%`,
                            }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            STATUS_STYLES[r.fee_status] || ''
                          }`}
                        >
                          {r.fee_status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {r.payments.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {r.payments.map((p) => (
                              <div
                                key={p.id}
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] px-2.5 py-1 text-xs"
                              >
                                <button
                                  type="button"
                                  onClick={() => openReceipt(p.id)}
                                  className="font-mono-code inline-flex items-center gap-1 font-medium text-[var(--tm-accent)] hover:underline"
                                  title={`View Receipt (${p.payment_mode} on ${p.payment_date})`}
                                >
                                  <Receipt className="h-3.5 w-3.5" />
                                  {p.receipt_number} ({formatCurrency(p.amount_paid)})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePayment(p)}
                                  className="ml-1 p-1 text-[var(--tm-faint)] hover:text-[var(--tm-danger)]"
                                  title="Delete payment"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-[var(--tm-faint)]">No payments</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {r.balance > 0 && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedStudentForPay(r);
                                  setPayModalOpen(true);
                                }}
                                className="btn-success inline-flex min-h-[38px] items-center gap-1 px-3 py-1.5 text-xs"
                              >
                                <IndianRupee className="h-3.5 w-3.5" />
                                Pay
                              </button>

                              <button
                                type="button"
                                onClick={() => handleCopyReminder(r)}
                                className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs"
                                title="Copy pre-filled WhatsApp fee reminder"
                              >
                                {copiedId === r.student_id ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-[var(--tm-success)]" />
                                    Copied!
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5 text-[var(--tm-accent)]" />
                                    Copy Reminder
                                  </>
                                )}
                              </button>

                              <a
                                href={getWhatsAppUrl(r)}
                                target="_blank"
                                rel="noreferrer"
                                className="saas-badge-success flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl transition hover:brightness-110"
                                title="Open in WhatsApp"
                              >
                                <MessageCircle className="h-4 w-4" />
                              </a>
                            </>
                          )}

                          {r.payments.length > 0 && r.balance === 0 && (
                            <button
                              type="button"
                              onClick={() => openReceipt(r.payments[0].id)}
                              className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--tm-accent)]"
                            >
                              <Receipt className="h-3.5 w-3.5" />
                              Latest Receipt
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </ScrollReveal>

      <RecordPaymentModal
        isOpen={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        students={allStudents}
        preselectedStudent={selectedStudentForPay}
        defaultMonth={month}
        onRecorded={(payment) => {
          showToast?.(`Payment recorded (${payment.receipt_number})!`);
          loadFeeSummary();
          openReceipt(payment.id);
        }}
      />

      <ReceiptModal receipt={receiptData} onClose={() => setReceiptData(null)} />
    </div>
  );
}
