import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Clock, Save, XCircle } from 'lucide-react';
import { api, formatMonthLabel, getCurrentMonth, getTodayDate } from '../lib/api';
import ScrollReveal from '../components/ScrollReveal';
import { ChalkUnderline } from '../components/ChalkMotifs';

export default function AttendancePage({ navContext, showToast }) {
  const [batches, setBatches] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState(navContext?.batchId ? String(navContext.batchId) : '');
  const [selectedDate, setSelectedDate] = useState(navContext?.date || getTodayDate());
  const [sheetRecords, setSheetRecords] = useState([]);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [saving, setSaving] = useState(false);

  const [reportMonth, setReportMonth] = useState(getCurrentMonth());
  const [reportBatchId, setReportBatchId] = useState('all');
  const [lowOnly, setLowOnly] = useState(Boolean(navContext?.showLowAttendance));
  const [threshold, setThreshold] = useState('75');
  const [summaryRows, setSummaryRows] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    if (navContext?.batchId) setSelectedBatchId(String(navContext.batchId));
    if (navContext?.date) setSelectedDate(navContext.date);
    if (navContext?.showLowAttendance !== undefined) setLowOnly(Boolean(navContext.showLowAttendance));
  }, [navContext]);

  useEffect(() => {
    api
      .get('/batches')
      .then((res) => {
        const list = res.batches || [];
        setBatches(list);
        if (!selectedBatchId && list.length > 0) {
          setSelectedBatchId(String(list[0].id));
        }
      })
      .catch((err) => showToast?.(err.message, 'error'));
  }, []);

  const loadSheet = useCallback(async () => {
    if (!selectedBatchId || !selectedDate) return;
    setLoadingSheet(true);
    try {
      const res = await api.get(
        `/attendance?batchId=${encodeURIComponent(selectedBatchId)}&date=${encodeURIComponent(selectedDate)}`
      );
      setSheetRecords(
        (res.records || []).map((r) => ({
          ...r,
          status: r.status || 'present',
        }))
      );
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setLoadingSheet(false);
    }
  }, [selectedBatchId, selectedDate, showToast]);

  const loadSummary = useCallback(async () => {
    setLoadingSummary(true);
    try {
      const params = new URLSearchParams({ month: reportMonth, batchId: reportBatchId });
      if (lowOnly) {
        params.set('maxPercentage', threshold);
      }
      const res = await api.get(`/attendance/summary?${params.toString()}`);
      setSummaryRows(res.summary || []);
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setLoadingSummary(false);
    }
  }, [reportMonth, reportBatchId, lowOnly, threshold, showToast]);

  useEffect(() => {
    loadSheet();
  }, [loadSheet]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const updateStudentStatus = (studentId, nextStatus) => {
    setSheetRecords((prev) =>
      prev.map((r) => (r.student_id === studentId ? { ...r, status: nextStatus } : r))
    );
  };

  const updateStudentRemarks = (studentId, remarks) => {
    setSheetRecords((prev) =>
      prev.map((r) => (r.student_id === studentId ? { ...r, remarks } : r))
    );
  };

  const markAllPresent = () => {
    setSheetRecords((prev) => prev.map((r) => ({ ...r, status: 'present' })));
  };

  const handleSaveAttendance = async () => {
    if (!selectedBatchId || sheetRecords.length === 0) return;
    setSaving(true);
    try {
      await api.post('/attendance/bulk', {
        batchId: Number(selectedBatchId),
        date: selectedDate,
        records: sheetRecords.map((r) => ({
          student_id: r.student_id,
          status: r.status || 'present',
          remarks: r.remarks || '',
        })),
      });
      showToast?.(`Attendance saved for ${selectedDate}!`);
      loadSummary();
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const statusCounts = sheetRecords.reduce(
    (acc, r) => {
      if (r.status === 'present') acc.present += 1;
      else if (r.status === 'late') acc.late += 1;
      else if (r.status === 'absent') acc.absent += 1;
      return acc;
    },
    { present: 0, late: 0, absent: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-dashed border-[rgba(244,241,230,0.3)] pb-4">
        <h2 className="font-chalk text-3xl text-[#F4F1E6]">Attendance Roll Call</h2>
        <ChalkUnderline className="mt-1 h-2 w-40" />
        <p className="mt-2 text-sm text-[#B8C4B9]">
          Mark daily batch attendance with one tap and track monthly attendance percentages.
        </p>
      </div>

      {/* Daily Attendance Marking Card */}
      <ScrollReveal>
        <section className="slate-card p-5">
          <div className="flex flex-col justify-between gap-4 border-b border-dashed border-[rgba(244,241,230,0.28)] pb-4 lg:flex-row lg:items-end">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                  Select Batch
                </label>
                <select
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                  className="chalk-input min-w-[220px] px-3.5 text-sm"
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.active_students_count} students)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                  Class Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="chalk-input font-data px-3.5 text-sm"
                />
              </div>

              <div className="font-data flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full border border-[#8FD19E]/50 bg-[#8FD19E]/15 px-3 py-1 text-[#8FD19E]">
                  Present: {statusCounts.present}
                </span>
                <span className="rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-1 text-[#D4AF37]">
                  Late: {statusCounts.late}
                </span>
                <span className="rounded-full border border-[#E8985E]/50 bg-[#E8985E]/15 px-3 py-1 text-[#E8985E]">
                  Absent: {statusCounts.absent}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={markAllPresent}
                disabled={sheetRecords.length === 0}
                className="btn-chalk-outline inline-flex items-center gap-1.5 px-4 py-2 text-sm disabled:opacity-50"
              >
                <Check className="h-4 w-4 text-[#8FD19E]" />
                Mark All Present
              </button>
              <button
                type="button"
                onClick={handleSaveAttendance}
                disabled={saving || sheetRecords.length === 0}
                className="btn-brass inline-flex items-center gap-2 px-5 py-2 text-sm disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
          </div>

          <div className="mt-4 divide-y divide-dashed divide-[rgba(244,241,230,0.2)]">
            {loadingSheet ? (
              <p className="py-8 text-center text-sm text-[#B8C4B9]">Loading batch roster...</p>
            ) : sheetRecords.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#B8C4B9]">
                No active students enrolled in this batch.
              </p>
            ) : (
              sheetRecords.map((r) => (
                <div
                  key={r.student_id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold text-[#F4F1E6]">{r.name}</p>
                    <p className="text-xs text-[#B8C4B9]">
                      {r.grade} • Parent: {r.parent_name}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="inline-flex rounded-lg border border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E] p-1">
                      <button
                        type="button"
                        onClick={() => updateStudentStatus(r.student_id, 'present')}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 text-xs font-bold transition ${
                          r.status === 'present'
                            ? 'bg-[#8FD19E] text-[#14261B]'
                            : 'text-[#B8C4B9] hover:text-[#F4F1E6]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStudentStatus(r.student_id, 'late')}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 text-xs font-bold transition ${
                          r.status === 'late'
                            ? 'bg-[#D4AF37] text-[#16261F]'
                            : 'text-[#B8C4B9] hover:text-[#F4F1E6]'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Late
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStudentStatus(r.student_id, 'absent')}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 text-xs font-bold transition ${
                          r.status === 'absent'
                            ? 'bg-[#E8985E] text-[#1C140E]'
                            : 'text-[#B8C4B9] hover:text-[#F4F1E6]'
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Absent
                      </button>
                    </div>

                    <input
                      type="text"
                      value={r.remarks || ''}
                      onChange={(e) => updateStudentRemarks(r.student_id, e.target.value)}
                      placeholder="Remarks (optional)"
                      className="chalk-input w-44 px-3 text-xs"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* Monthly Attendance Summary */}
      <ScrollReveal delay={80}>
        <section className="slate-card p-5">
          <div className="mb-4 flex flex-col justify-between gap-4 border-b border-dashed border-[rgba(244,241,230,0.28)] pb-4 sm:flex-row sm:items-end">
            <div>
              <h3 className="font-chalk text-2xl text-[#F4F1E6]">
                Monthly Register — {formatMonthLabel(reportMonth)}
              </h3>
              <p className="text-xs text-[#B8C4B9]">
                View monthly percentages and filter students below the attendance threshold.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="month"
                value={reportMonth}
                onChange={(e) => setReportMonth(e.target.value)}
                className="chalk-input font-data px-3 text-sm"
              />

              <select
                value={reportBatchId}
                onChange={(e) => setReportBatchId(e.target.value)}
                className="chalk-input px-3 text-sm"
              >
                <option value="all">All Batches</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setLowOnly((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
                  lowOnly
                    ? 'border-[#E8985E] bg-[#E8985E]/20 text-[#E8985E]'
                    : 'border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E] text-[#B8C4B9] hover:text-[#F4F1E6]'
                }`}
              >
                <AlertTriangle className="h-4 w-4" />
                Low (&lt; {threshold}%)
              </button>

              {lowOnly && (
                <select
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="chalk-input font-data border-[#E8985E] px-2.5 text-sm font-semibold text-[#E8985E]"
                >
                  <option value="60">&lt; 60%</option>
                  <option value="75">&lt; 75%</option>
                  <option value="85">&lt; 85%</option>
                </select>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="font-data w-full text-left text-sm">
              <thead className="border-b border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E]/90 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3 text-center">Present</th>
                  <th className="px-4 py-3 text-center">Late</th>
                  <th className="px-4 py-3 text-center">Absent</th>
                  <th className="px-4 py-3">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-[rgba(244,241,230,0.18)]">
                {loadingSummary ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#B8C4B9]">
                      Calculating monthly attendance...
                    </td>
                  </tr>
                ) : summaryRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#B8C4B9]">
                      {lowOnly
                        ? `No students below ${threshold}% attendance for ${formatMonthLabel(reportMonth)}.`
                        : 'No attendance records found for this filter.'}
                    </td>
                  </tr>
                ) : (
                  summaryRows.map((row) => {
                    const pct = row.attendance_percentage;
                    const isLow = pct !== null && pct < Number(threshold);
                    return (
                      <tr key={row.student_id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#F4F1E6]">{row.name}</p>
                          <p className="text-xs text-[#B8C4B9]">
                            {row.grade} • {row.parent_phone}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#B8C4B9]">
                          {row.batch_name || 'Unassigned'}
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-[#8FD19E]">
                          {row.present_count}
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-[#D4AF37]">
                          {row.late_count}
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-[#E8985E]">
                          {row.absent_count}
                        </td>
                        <td className="px-4 py-3">
                          {pct === null ? (
                            <span className="text-xs text-[#B8C4B9]">No classes logged</span>
                          ) : (
                            <div className="flex items-center gap-3">
                              <div className="h-2 w-28 overflow-hidden rounded-full bg-[#15251E]">
                                <div
                                  className={`h-full rounded-full ${
                                    isLow
                                      ? 'bg-[#E8985E]'
                                      : pct >= 90
                                        ? 'bg-[#8FD19E]'
                                        : 'bg-[#D4AF37]'
                                  }`}
                                  style={{ width: `${Math.min(100, pct)}%` }}
                                />
                              </div>
                              <span
                                className={`text-xs font-bold ${
                                  isLow ? 'text-[#E8985E]' : 'text-[#F4F1E6]'
                                }`}
                              >
                                {pct}% ({row.present_count + row.late_count}/{row.total_classes})
                              </span>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
