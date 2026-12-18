import { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Clock,
  Copy,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { api, formatCurrency, formatTime12h } from '../lib/api';
import Modal from '../components/Modal';
import StudentFormModal from '../components/StudentFormModal';
import PerformanceChart from '../components/PerformanceChart';
import ScrollReveal from '../components/ScrollReveal';
import SlateSpotlight from '../components/SlateSpotlight';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST'
  );
}

export default function StudentsBatchesPage({ navContext, showToast }) {
  const [subTab, setSubTab] = useState(navContext?.subTab || 'students');
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active');

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [profileData, setProfileData] = useState(null);

  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [batchForm, setBatchForm] = useState({
    name: '',
    subject: '',
    grade_level: '',
    schedule_days: ['Mon', 'Wed', 'Fri'],
    start_time: '16:30',
    end_time: '18:00',
    default_monthly_fee: '1500',
    room_or_mode: 'Offline Classroom',
  });
  const [batchSaving, setBatchSaving] = useState(false);

  const openStudentProfile = useCallback(
    async (studentId) => {
      try {
        const res = await api.get(`/students/${studentId}`);
        setProfileData(res);
      } catch (err) {
        showToast?.(err.message, 'error');
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (navContext?.subTab) {
      setSubTab(navContext.subTab);
    }
    if (navContext?.studentId) {
      openStudentProfile(navContext.studentId);
    }
  }, [navContext, openStudentProfile]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: statusFilter });
      if (batchFilter !== 'all') params.set('batchId', batchFilter);
      if (search.trim()) params.set('search', search.trim());

      const [batchesRes, studentsRes] = await Promise.all([
        api.get('/batches'),
        api.get(`/students?${params.toString()}`),
      ]);
      setBatches(batchesRes.batches || []);
      setStudents(studentsRes.students || []);
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, batchFilter, search, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleArchiveToggle = async (student) => {
    try {
      await api.patch(`/students/${student.id}/archive`);
      showToast?.(
        student.status === 'active'
          ? `${student.name} moved to archive.`
          : `${student.name} restored to active students.`
      );
      loadData();
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  };

  const openBatchModal = (batch = null) => {
    setEditingBatch(batch);
    if (batch) {
      setBatchForm({
        name: batch.name,
        subject: batch.subject,
        grade_level: batch.grade_level,
        schedule_days: batch.schedule_days || [],
        start_time: batch.start_time,
        end_time: batch.end_time,
        default_monthly_fee: String(batch.default_monthly_fee || 0),
        room_or_mode: batch.room_or_mode || 'Offline Classroom',
      });
    } else {
      setBatchForm({
        name: '',
        subject: '',
        grade_level: '',
        schedule_days: ['Mon', 'Wed', 'Fri'],
        start_time: '16:30',
        end_time: '18:00',
        default_monthly_fee: '1500',
        room_or_mode: 'Offline Classroom',
      });
    }
    setBatchModalOpen(true);
  };

  const toggleDay = (day) => {
    setBatchForm((prev) => {
      const exists = prev.schedule_days.includes(day);
      return {
        ...prev,
        schedule_days: exists
          ? prev.schedule_days.filter((d) => d !== day)
          : [...prev.schedule_days, day],
      };
    });
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    if (batchForm.schedule_days.length === 0) {
      showToast?.('Please select at least one day of the week.', 'error');
      return;
    }
    setBatchSaving(true);
    try {
      const payload = {
        ...batchForm,
        default_monthly_fee: Number(batchForm.default_monthly_fee) || 0,
      };
      if (editingBatch) {
        await api.put(`/batches/${editingBatch.id}`, payload);
        showToast?.('Batch updated successfully!');
      } else {
        await api.post('/batches', payload);
        showToast?.('Batch created successfully!');
      }
      setBatchModalOpen(false);
      loadData();
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setBatchSaving(false);
    }
  };

  const handleDeleteBatch = async (batch) => {
    if (!window.confirm(`Delete batch "${batch.name}"? Enrolled students will become unassigned.`)) {
      return;
    }
    try {
      await api.del(`/batches/${batch.id}`);
      showToast?.('Batch deleted.');
      loadData();
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Segmented Switch */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--tm-border)] pb-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl font-bold text-[var(--tm-text)]">
            Students &amp; Batches
          </h2>
          <p className="mt-1 text-sm text-[var(--tm-muted)]">
            Manage enrolled learners, parent WhatsApp contacts, and batch schedules.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[var(--tm-border)] bg-[var(--tm-surface)] p-1">
          <button
            type="button"
            onClick={() => setSubTab('students')}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-sm font-semibold transition active:scale-95 ${
              subTab === 'students'
                ? 'bg-[#0066cc] text-white'
                : 'text-[var(--tm-muted)] hover:text-[var(--tm-text)]'
            }`}
          >
            Students ({students.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('batches')}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-sm font-semibold transition active:scale-95 ${
              subTab === 'batches'
                ? 'bg-[#0066cc] text-white'
                : 'text-[var(--tm-muted)] hover:text-[var(--tm-text)]'
            }`}
          >
            Batches ({batches.length})
          </button>
        </div>
      </div>

      {subTab === 'students' ? (
        <>
          <ScrollReveal>
            <div className="saas-card flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[210px] flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--tm-faint)]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search student, parent, school, phone..."
                    className="saas-input w-full pl-10 pr-3 text-sm"
                  />
                </div>

                <select
                  value={batchFilter}
                  onChange={(e) => setBatchFilter(e.target.value)}
                  className="saas-input px-3 text-sm"
                >
                  <option value="all">All Batches</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="saas-input px-3 text-sm"
                >
                  <option value="active">Active Students</option>
                  <option value="archived">Archived</option>
                  <option value="all">All Statuses</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingStudent(null);
                  setStudentModalOpen(true);
                }}
                className="btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm"
              >
                <Plus className="h-4 w-4" />
                Add Student
              </button>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={60}>
            <div className="saas-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="font-data w-full text-left text-sm">
                  <thead className="border-b border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] text-[11px] font-semibold uppercase tracking-wider text-[var(--tm-muted)]">
                    <tr>
                      <th className="px-4 py-3.5">Student</th>
                      <th className="px-4 py-3.5">Batch</th>
                      <th className="px-4 py-3.5">Parent &amp; WhatsApp</th>
                      <th className="px-4 py-3.5">Monthly Fee</th>
                      <th className="px-4 py-3.5">Joined</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--tm-divider)]">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-[var(--tm-muted)]">
                          Loading students...
                        </td>
                      </tr>
                    ) : students.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-[var(--tm-muted)]">
                          No students found matching your filters.
                        </td>
                      </tr>
                    ) : (
                      students.map((s) => (
                        <tr
                          key={s.id}
                          className="transition hover:bg-[var(--tm-surface-elevated)]/60"
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tm-accent-soft)] text-xs font-semibold text-[var(--tm-accent)]">
                                {getInitials(s.name)}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-[var(--tm-text)]">
                                    {s.name}
                                  </span>
                                  {s.status === 'archived' && (
                                    <span className="rounded-full border border-[var(--tm-border-strong)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--tm-muted)]">
                                      Archived
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[var(--tm-muted)]">
                                  {s.grade} • {s.school_college}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            {s.batch_name ? (
                              <span className="saas-badge-accent inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium">
                                {s.batch_name}
                              </span>
                            ) : (
                              <span className="text-xs text-[var(--tm-faint)]">Unassigned</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-[var(--tm-text)]">{s.parent_name}</p>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(s.parent_phone);
                                  showToast?.(`Copied ${s.parent_phone}`);
                                } catch {
                                  showToast?.(s.parent_phone);
                                }
                              }}
                              className="font-mono-code inline-flex items-center gap-1 text-xs text-[var(--tm-muted)] transition hover:text-[var(--tm-accent)]"
                              title="Copy parent phone number"
                            >
                              {s.parent_phone}
                              <Copy className="h-3 w-3 opacity-65" />
                            </button>
                          </td>
                          <td className="px-4 py-3.5 font-bold text-[var(--tm-success)]">
                            {formatCurrency(s.monthly_fee)}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[var(--tm-muted)]">
                            {s.joining_date}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => openStudentProfile(s.id)}
                                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--tm-muted)] hover:bg-[var(--tm-surface-elevated)] hover:text-[var(--tm-accent)]"
                                title="View Student Profile"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingStudent(s);
                                  setStudentModalOpen(true);
                                }}
                                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--tm-muted)] hover:bg-[var(--tm-surface-elevated)] hover:text-[var(--tm-info)]"
                                title="Edit Student"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleArchiveToggle(s)}
                                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--tm-muted)] hover:bg-[var(--tm-surface-elevated)] hover:text-[var(--tm-warning)]"
                                title={s.status === 'active' ? 'Archive Student' : 'Restore Student'}
                              >
                                {s.status === 'active' ? (
                                  <Archive className="h-4 w-4" />
                                ) : (
                                  <ArchiveRestore className="h-4 w-4 text-[var(--tm-success)]" />
                                )}
                              </button>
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
        </>
      ) : (
        <>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => openBatchModal(null)}
              className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
            >
              <Plus className="h-4 w-4" />
              Create New Batch
            </button>
          </div>

          <ScrollReveal>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {batches.map((b) => (
                <SlateSpotlight
                  key={b.id}
                  className="saas-stat-card flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="saas-badge-accent inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold">
                          {b.subject} • {b.grade_level}
                        </span>
                        <h3 className="font-display mt-2.5 text-xl font-bold text-[var(--tm-text)]">
                          {b.name}
                        </h3>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => openBatchModal(b)}
                          className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[var(--tm-muted)] hover:bg-[var(--tm-surface-elevated)] hover:text-[var(--tm-accent)]"
                          title="Edit Batch"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBatch(b)}
                          className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[var(--tm-muted)] hover:bg-[var(--tm-surface-elevated)] hover:text-[var(--tm-danger)]"
                          title="Delete Batch"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(b.schedule_days || []).map((day) => (
                        <span
                          key={day}
                          className="rounded-md border border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--tm-text)]"
                        >
                          {day}
                        </span>
                      ))}
                    </div>

                    <div className="font-data mt-4 space-y-1.5 text-xs text-[var(--tm-muted)]">
                      <p className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-[var(--tm-accent)]" />
                        {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)} ({b.room_or_mode})
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-[var(--tm-success)]" />
                        {b.active_students_count} active students
                      </p>
                    </div>
                  </div>

                  <div className="saas-divider mt-5 flex items-center justify-between pt-3.5">
                    <span className="text-xs text-[var(--tm-muted)]">Default Fee</span>
                    <span className="font-data text-base font-bold text-[var(--tm-success)]">
                      {formatCurrency(b.default_monthly_fee)}/mo
                    </span>
                  </div>
                </SlateSpotlight>
              ))}
            </div>
          </ScrollReveal>
        </>
      )}

      <StudentFormModal
        isOpen={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        batches={batches}
        initialStudent={editingStudent}
        onSaved={() => {
          showToast?.(editingStudent ? 'Student updated!' : 'Student added!');
          loadData();
        }}
      />

      <Modal
        isOpen={Boolean(profileData)}
        onClose={() => setProfileData(null)}
        title={profileData?.student?.name || 'Student Profile'}
        subtitle={`${profileData?.student?.grade || ''} • ${profileData?.student?.school_college || ''}`}
        maxWidth="max-w-3xl"
      >
        {profileData && (
          <div className="space-y-6">
            <div className="saas-subcard font-data grid grid-cols-1 gap-4 p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
                  Parent &amp; WhatsApp
                </p>
                <p className="mt-1 font-semibold text-[var(--tm-text)]">
                  {profileData.student.parent_name}
                </p>
                <p className="font-mono-code text-xs text-[var(--tm-muted)]">
                  {profileData.student.parent_phone}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
                  Batch &amp; Fee
                </p>
                <p className="mt-1 font-semibold text-[var(--tm-text)]">
                  {profileData.student.batch_name || 'Unassigned'}
                </p>
                <p className="text-xs font-semibold text-[var(--tm-success)]">
                  {formatCurrency(profileData.student.monthly_fee)}/month
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tm-faint)]">
                  Attendance
                </p>
                {(() => {
                  const st = profileData.attendanceStats;
                  const total = Number(st?.total_classes || 0);
                  const attended = Number(st?.present_count || 0) + Number(st?.late_count || 0);
                  const pct = total > 0 ? Math.round((attended / total) * 100) : null;
                  return (
                    <>
                      <p className="mt-1 text-xl font-bold text-[var(--tm-accent)]">
                        {pct !== null ? `${pct}%` : 'No records'}
                      </p>
                      <p className="text-xs text-[var(--tm-muted)]">
                        {attended}/{total} classes attended
                      </p>
                    </>
                  );
                })()}
              </div>
            </div>

            {profileData.student.notes && (
              <div className="saas-subcard px-4 py-3 text-sm">
                <span className="font-semibold text-[var(--tm-accent)]">Tutor Notes: </span>
                <span className="text-[var(--tm-text)]">{profileData.student.notes}</span>
              </div>
            )}

            <div>
              <h4 className="font-display mb-3 text-lg font-bold text-[var(--tm-text)]">
                Test Performance Trend
              </h4>
              <PerformanceChart
                labels={profileData.testScores.map((t) => t.title)}
                seriesList={
                  profileData.testScores.length
                    ? [
                        {
                          name: profileData.student.name,
                          points: profileData.testScores.map((t) => t.percentage),
                        },
                      ]
                    : []
                }
                height={200}
              />
            </div>

            <div>
              <h4 className="font-display mb-2 text-lg font-bold text-[var(--tm-text)]">
                Recent Fee Payments
              </h4>
              {profileData.feeHistory.length ? (
                <div className="saas-subcard font-data divide-y divide-[var(--tm-divider)] overflow-hidden">
                  {profileData.feeHistory.map((fp) => (
                    <div key={fp.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                      <div>
                        <span className="font-mono-code text-xs font-semibold text-[var(--tm-accent)]">
                          {fp.receipt_number}
                        </span>{' '}
                        <span className="text-[var(--tm-muted)]">
                          • {fp.billing_month} • {fp.payment_mode} ({fp.payment_date})
                        </span>
                      </div>
                      <span className="font-semibold text-[var(--tm-success)]">
                        {formatCurrency(fp.amount_paid)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--tm-muted)]">No payments recorded yet.</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title={editingBatch ? 'Edit Batch' : 'Create New Batch'}
        subtitle="Configure subject, class schedule days, timings, and default fee."
      >
        <form onSubmit={handleBatchSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--tm-muted)]">
              Batch Name *
            </label>
            <input
              type="text"
              required
              value={batchForm.name}
              onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
              placeholder="e.g., Class 10 Maths"
              className="saas-input w-full px-3.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--tm-muted)]">
                Subject *
              </label>
              <input
                type="text"
                required
                value={batchForm.subject}
                onChange={(e) => setBatchForm({ ...batchForm, subject: e.target.value })}
                placeholder="e.g., Mathematics"
                className="saas-input w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--tm-muted)]">
                Grade / Level *
              </label>
              <input
                type="text"
                required
                value={batchForm.grade_level}
                onChange={(e) => setBatchForm({ ...batchForm, grade_level: e.target.value })}
                placeholder="e.g., Class 10"
                className="saas-input w-full px-3.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--tm-muted)]">
              Days of the Week *
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => {
                const selected = batchForm.schedule_days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      selected
                        ? 'bg-[var(--tm-accent)] text-white'
                        : 'border border-[var(--tm-border)] bg-[var(--tm-surface-subtle)] text-[var(--tm-muted)] hover:text-[var(--tm-text)]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--tm-muted)]">
                Start Time *
              </label>
              <input
                type="time"
                required
                value={batchForm.start_time}
                onChange={(e) => setBatchForm({ ...batchForm, start_time: e.target.value })}
                className="saas-input font-data w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--tm-muted)]">
                End Time *
              </label>
              <input
                type="time"
                required
                value={batchForm.end_time}
                onChange={(e) => setBatchForm({ ...batchForm, end_time: e.target.value })}
                className="saas-input font-data w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--tm-muted)]">
                Default Monthly Fee (₹)
              </label>
              <input
                type="number"
                min="0"
                value={batchForm.default_monthly_fee}
                onChange={(e) => setBatchForm({ ...batchForm, default_monthly_fee: e.target.value })}
                className="saas-input font-data w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--tm-muted)]">
                Room / Mode
              </label>
              <input
                type="text"
                value={batchForm.room_or_mode}
                onChange={(e) => setBatchForm({ ...batchForm, room_or_mode: e.target.value })}
                placeholder="Room A / Online"
                className="saas-input w-full px-3.5 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setBatchModalOpen(false)}
              className="btn-secondary px-5 py-2.5 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={batchSaving}
              className="btn-primary px-6 py-2.5 text-sm disabled:opacity-60"
            >
              {batchSaving ? 'Saving...' : editingBatch ? 'Update Batch' : 'Create Batch'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
