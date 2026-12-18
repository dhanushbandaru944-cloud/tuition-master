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
import { ChalkUnderline } from '../components/ChalkMotifs';

const STATUS_STYLES = {
  Paid: 'border border-[#8FD19E]/50 bg-[#8FD19E]/15 text-[#8FD19E]',
  Partial: 'border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#D4AF37]',
  Overdue: 'border border-[#E8985E]/50 bg-[#E8985E]/15 text-[#E8985E]',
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
    if (!window.confirm(`Delete payment ${payment.receipt_number} (${formatCurrency(payment.amount_paid)})?`)) {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-dashed border-[rgba(244,241,230,0.3)] pb-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-chalk text-3xl text-[#F4F1E6]">Fee Ledger &amp; Receipts</h2>
          <ChalkUnderline className="mt-1 h-2 w-40" />
          <p className="mt-2 text-sm text-[#B8C4B9]">
            Monthly tuition status ({formatMonthLabel(month)}), receipts, and WhatsApp reminders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedStudentForPay(null);
            setPayModalOpen(true);
          }}
          className="btn-mint inline-flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          <Plus className="h-4 w-4" />
          Record Fee Payment
        </button>
      </div>

      {/* Summary Strip */}
      <ScrollReveal>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="slate-stat-card p-4">
            <p className="font-chalk text-lg text-[#B8C4B9]">
              Expected ({formatMonthLabel(month)})
            </p>
            <p className="font-data mt-1 text-2xl font-extrabold text-[#F4F1E6]">
              {formatCurrency(totals.expected)}
            </p>
            <p className="font-data mt-1 text-xs text-[#B8C4B9]">
              {totals.paidCount} Paid • {totals.partialCount} Partial • {totals.overdueCount} Overdue
            </p>
          </div>

          <div className="slate-stat-card p-4">
            <p className="font-chalk text-lg text-[#B8C4B9]">Fees Collected</p>
            <p className="font-data mt-1 text-2xl font-extrabold text-[#8FD19E]">
              {formatCurrency(totals.collected)}
            </p>
            <p className="font-data mt-1 text-xs text-[#B8C4B9]">
              {totals.expected > 0 ? Math.round((totals.collected / totals.expected) * 100) : 0}% collected
            </p>
          </div>

          <div className="slate-stat-card p-4">
            <p className="font-chalk text-lg text-[#B8C4B9]">Pending Fee Dues</p>
            <p className="font-data mt-1 text-2xl font-extrabold text-[#E8985E]">
              {formatCurrency(totals.pending)}
            </p>
            <p className="font-data mt-1 text-xs text-[#B8C4B9]">
              Across {totals.partialCount + totals.overdueCount} students
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* Filters */}
      <ScrollReveal delay={40}>
        <div className="slate-card flex flex-wrap items-center gap-3 p-4">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="chalk-input font-data px-3 text-sm"
          />

          <select
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="chalk-input px-3 text-sm"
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
                className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  statusFilter === st
                    ? 'bg-[#D4AF37] text-[#16261F]'
                    : 'border border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E] text-[#B8C4B9] hover:text-[#F4F1E6]'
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
        <div className="slate-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="font-data w-full text-left text-sm">
              <thead className="border-b border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E]/90 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                <tr>
                  <th className="px-4 py-3.5">Student &amp; Batch</th>
                  <th className="px-4 py-3.5">Monthly Fee</th>
                  <th className="px-4 py-3.5">Paid / Balance</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Receipts</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-[rgba(244,241,230,0.18)]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#B8C4B9]">
                      Loading fee ledger...
                    </td>
                  </tr>
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#B8C4B9]">
                      No student fee records match your filters.
                    </td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r.student_id} className="hover:bg-white/5">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#F4F1E6]">{r.name}</p>
                        <p className="text-xs text-[#B8C4B9]">
                          {r.batch_name || 'No Batch'} • Parent: {r.parent_name} ({r.parent_phone})
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#F4F1E6]">
                        {formatCurrency(r.monthly_fee)}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#8FD19E]">
                          Paid: {formatCurrency(r.total_paid)}
                        </p>
                        {r.balance > 0 && (
                          <p className="text-xs font-semibold text-[#E8985E]">
                            Due: {formatCurrency(r.balance)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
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
                                className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E] px-2.5 py-1.5 text-xs"
                              >
                                <button
                                  type="button"
                                  onClick={() => openReceipt(p.id)}
                                  className="inline-flex items-center gap-1 font-medium text-[#D4AF37] hover:underline"
                                  title={`View Receipt (${p.payment_mode} on ${p.payment_date})`}
                                >
                                  <Receipt className="h-3.5 w-3.5" />
                                  {p.receipt_number} ({formatCurrency(p.amount_paid)})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePayment(p)}
                                  className="ml-1 p-1 text-[#B8C4B9] hover:text-[#E8985E]"
                                  title="Delete payment"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-[#B8C4B9]">No payments</span>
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
                                className="btn-mint inline-flex items-center gap-1 px-3 py-2 text-xs"
                              >
                                <IndianRupee className="h-3.5 w-3.5" />
                                Pay
                              </button>

                              <button
                                type="button"
                                onClick={() => handleCopyReminder(r)}
                                className="btn-chalk-outline inline-flex items-center gap-1.5 px-3 py-2 text-xs"
                                title="Copy pre-filled WhatsApp fee reminder"
                              >
                                {copiedId === r.student_id ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-[#8FD19E]" />
                                    Copied!
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5 text-[#D4AF37]" />
                                    Copy Reminder
                                  </>
                                )}
                              </button>

                              <a
                                href={getWhatsAppUrl(r)}
                                target="_blank"
                                rel="noreferrer"
                                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#8FD19E]/45 bg-[#8FD19E]/15 text-[#8FD19E] transition hover:bg-[#8FD19E]/25"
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
                              className="btn-chalk-outline inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#D4AF37]"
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
