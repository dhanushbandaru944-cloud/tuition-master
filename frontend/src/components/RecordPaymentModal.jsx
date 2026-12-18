import { useEffect, useState } from 'react';
import Modal from './Modal';
import { api, formatCurrency, getCurrentMonth, getTodayDate } from '../lib/api';

export default function RecordPaymentModal({
  isOpen,
  onClose,
  students = [],
  preselectedStudent = null,
  defaultMonth = getCurrentMonth(),
  onRecorded,
}) {
  const [form, setForm] = useState({
    student_id: '',
    billing_month: defaultMonth,
    amount_paid: '',
    payment_mode: 'UPI',
    payment_date: getTodayDate(),
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (preselectedStudent) {
      const due =
        preselectedStudent.balance !== undefined
          ? preselectedStudent.balance
          : preselectedStudent.monthly_fee;
      setForm({
        student_id: String(preselectedStudent.student_id || preselectedStudent.id),
        billing_month: preselectedStudent.billing_month || defaultMonth,
        amount_paid: due > 0 ? String(due) : String(preselectedStudent.monthly_fee || ''),
        payment_mode: 'UPI',
        payment_date: getTodayDate(),
        notes: '',
      });
    } else {
      const first = students[0];
      setForm({
        student_id: first ? String(first.id) : '',
        billing_month: defaultMonth,
        amount_paid: first ? String(first.monthly_fee || '') : '',
        payment_mode: 'UPI',
        payment_date: getTodayDate(),
        notes: '',
      });
    }
  }, [isOpen, preselectedStudent, students, defaultMonth]);

  const handleStudentSelect = (id) => {
    const found = students.find((s) => String(s.id) === String(id));
    setForm((prev) => ({
      ...prev,
      student_id: id,
      amount_paid: found ? String(found.monthly_fee || '') : prev.amount_paid,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await api.post('/fees/payments', {
        student_id: Number(form.student_id),
        billing_month: form.billing_month,
        amount_paid: Number(form.amount_paid),
        payment_mode: form.payment_mode,
        payment_date: form.payment_date,
        notes: form.notes,
      });
      onRecorded?.(res.payment);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Fee Payment"
      subtitle="Generate an official receipt automatically on payment."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-[#E8985E]/60 bg-[#E8985E]/15 px-4 py-3 text-xs font-medium text-[#E8985E]">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
            Student *
          </label>
          {preselectedStudent ? (
            <div className="rounded-lg border border-dashed border-[rgba(244,241,230,0.35)] bg-[#15251E] px-3.5 py-2.5 text-sm font-semibold">
              {preselectedStudent.name}{' '}
              <span className="font-data text-xs font-normal text-[#B8C4B9]">
                ({preselectedStudent.batch_name || 'No Batch'} • Monthly Fee:{' '}
                {formatCurrency(preselectedStudent.monthly_fee)})
              </span>
            </div>
          ) : (
            <select
              required
              value={form.student_id}
              onChange={(e) => handleStudentSelect(e.target.value)}
              className="chalk-input w-full px-3.5 text-sm"
            >
              <option value="">Select Student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.batch_name || 'No Batch'} ({formatCurrency(s.monthly_fee)}/mo)
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Billing Month *
            </label>
            <input
              type="month"
              required
              value={form.billing_month}
              onChange={(e) => setForm({ ...form, billing_month: e.target.value })}
              className="chalk-input font-data w-full px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Amount Paid (₹) *
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={form.amount_paid}
              onChange={(e) => setForm({ ...form, amount_paid: e.target.value })}
              className="chalk-input font-data w-full px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Payment Mode *
            </label>
            <select
              value={form.payment_mode}
              onChange={(e) => setForm({ ...form, payment_mode: e.target.value })}
              className="chalk-input w-full px-3.5 text-sm"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Payment Date *
            </label>
            <input
              type="date"
              required
              value={form.payment_date}
              onChange={(e) => setForm({ ...form, payment_date: e.target.value })}
              className="chalk-input font-data w-full px-3.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
            Notes / Reference (Optional)
          </label>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="e.g., GPay Ref #4812"
            className="chalk-input w-full px-3.5 text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={onClose} className="btn-chalk-outline px-5 py-2.5 text-sm">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-mint px-6 py-2.5 text-sm disabled:opacity-60">
            {saving ? 'Recording...' : 'Record & Generate Receipt'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
