import { useEffect, useState } from 'react';
import Modal from './Modal';
import { api, getTodayDate } from '../lib/api';

export default function StudentFormModal({ isOpen, onClose, batches = [], initialStudent = null, onSaved }) {
  const [form, setForm] = useState({
    name: '',
    grade: '',
    school_college: '',
    parent_name: '',
    parent_phone: '',
    batch_id: '',
    monthly_fee: '',
    joining_date: getTodayDate(),
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialStudent) {
      setForm({
        name: initialStudent.name || '',
        grade: initialStudent.grade || '',
        school_college: initialStudent.school_college || '',
        parent_name: initialStudent.parent_name || '',
        parent_phone: initialStudent.parent_phone || '',
        batch_id: initialStudent.batch_id ? String(initialStudent.batch_id) : '',
        monthly_fee: initialStudent.monthly_fee !== undefined ? String(initialStudent.monthly_fee) : '',
        joining_date: initialStudent.joining_date || getTodayDate(),
        notes: initialStudent.notes || '',
      });
    } else {
      const firstBatch = batches[0];
      setForm({
        name: '',
        grade: firstBatch?.grade_level || '',
        school_college: '',
        parent_name: '',
        parent_phone: '',
        batch_id: firstBatch ? String(firstBatch.id) : '',
        monthly_fee: firstBatch ? String(firstBatch.default_monthly_fee || '') : '',
        joining_date: getTodayDate(),
        notes: '',
      });
    }
  }, [isOpen, initialStudent, batches]);

  const handleBatchChange = (nextBatchId) => {
    const matched = batches.find((b) => String(b.id) === String(nextBatchId));
    setForm((prev) => ({
      ...prev,
      batch_id: nextBatchId,
      monthly_fee:
        !initialStudent && matched
          ? String(matched.default_monthly_fee || prev.monthly_fee)
          : prev.monthly_fee,
      grade: !initialStudent && !prev.grade && matched ? matched.grade_level : prev.grade,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        batch_id: form.batch_id ? Number(form.batch_id) : null,
        monthly_fee: Number(form.monthly_fee) || 0,
      };
      if (initialStudent) {
        await api.put(`/students/${initialStudent.id}`, payload);
      } else {
        await api.post('/students', payload);
      }
      onSaved?.();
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
      title={initialStudent ? 'Edit Student Details' : 'Add New Student'}
      subtitle="Enter student, parent WhatsApp contact, batch, and monthly fee details."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-[#E8985E]/60 bg-[#E8985E]/15 px-4 py-3 text-xs font-medium text-[#E8985E]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Student Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Aarav Mehta"
              className="chalk-input w-full px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Class / Grade *
            </label>
            <input
              type="text"
              required
              value={form.grade}
              onChange={(e) => setForm({ ...form, grade: e.target.value })}
              placeholder="e.g., Class 10"
              className="chalk-input w-full px-3.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              School / College *
            </label>
            <input
              type="text"
              required
              value={form.school_college}
              onChange={(e) => setForm({ ...form, school_college: e.target.value })}
              placeholder="e.g., Delhi Public School"
              className="chalk-input w-full px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Parent / Guardian Name *
            </label>
            <input
              type="text"
              required
              value={form.parent_name}
              onChange={(e) => setForm({ ...form, parent_name: e.target.value })}
              placeholder="e.g., Sanjay Mehta"
              className="chalk-input w-full px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Parent Phone / WhatsApp *
            </label>
            <input
              type="tel"
              required
              value={form.parent_phone}
              onChange={(e) => setForm({ ...form, parent_phone: e.target.value })}
              placeholder="e.g., +919820112233"
              className="chalk-input font-data w-full px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Batch / Subject
            </label>
            <select
              value={form.batch_id}
              onChange={(e) => handleBatchChange(e.target.value)}
              className="chalk-input w-full px-3.5 text-sm"
            >
              <option value="">Unassigned</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.subject})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Monthly Fee (₹) *
            </label>
            <input
              type="number"
              min="0"
              required
              value={form.monthly_fee}
              onChange={(e) => setForm({ ...form, monthly_fee: e.target.value })}
              placeholder="1500"
              className="chalk-input font-data w-full px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Joining Date *
            </label>
            <input
              type="date"
              required
              value={form.joining_date}
              onChange={(e) => setForm({ ...form, joining_date: e.target.value })}
              className="chalk-input font-data w-full px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Strengths, focus areas..."
              className="chalk-input w-full px-3.5 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={onClose} className="btn-chalk-outline px-5 py-2.5 text-sm">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-brass px-6 py-2.5 text-sm disabled:opacity-60">
            {saving ? 'Saving...' : initialStudent ? 'Update Student' : 'Add Student'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
