import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Plus, Save, Trash2, TrendingUp } from 'lucide-react';
import { api, getTodayDate } from '../lib/api';
import Modal from '../components/Modal';
import PerformanceChart from '../components/PerformanceChart';
import ScrollReveal from '../components/ScrollReveal';
import { ChalkUnderline } from '../components/ChalkMotifs';

export default function TestsPage({ showToast }) {
  const [batches, setBatches] = useState([]);
  const [batchFilter, setBatchFilter] = useState('all');
  const [tests, setTests] = useState([]);
  const [selectedTestId, setSelectedTestId] = useState(null);
  const [selectedTest, setSelectedTest] = useState(null);
  const [scoreRows, setScoreRows] = useState([]);
  const [savingScores, setSavingScores] = useState(false);

  const [analyticsBatchId, setAnalyticsBatchId] = useState('');
  const [analytics, setAnalytics] = useState({ tests: [], students: [] });
  const [chartStudentFilter, setChartStudentFilter] = useState('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [testForm, setTestForm] = useState({
    batch_id: '',
    title: '',
    subject: '',
    test_date: getTodayDate(),
    max_marks: '100',
  });
  const [creatingTest, setCreatingTest] = useState(false);

  const loadBatchesAndTests = useCallback(async () => {
    try {
      const params = batchFilter !== 'all' ? `?batchId=${batchFilter}` : '';
      const [bRes, tRes] = await Promise.all([api.get('/batches'), api.get(`/tests${params}`)]);
      const batchList = bRes.batches || [];
      const testList = tRes.tests || [];
      setBatches(batchList);
      setTests(testList);

      if (testList.length > 0 && (!selectedTestId || !testList.some((t) => t.id === selectedTestId))) {
        setSelectedTestId(testList[0].id);
      } else if (testList.length === 0) {
        setSelectedTestId(null);
        setSelectedTest(null);
        setScoreRows([]);
      }

      if (!analyticsBatchId && batchList.length > 0) {
        setAnalyticsBatchId(String(batchList[0].id));
      }
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  }, [batchFilter, selectedTestId, analyticsBatchId, showToast]);

  useEffect(() => {
    loadBatchesAndTests();
  }, [loadBatchesAndTests]);

  const loadTestScores = useCallback(async () => {
    if (!selectedTestId) return;
    try {
      const res = await api.get(`/tests/${selectedTestId}/scores`);
      setSelectedTest(res.test);
      setScoreRows(
        (res.scores || []).map((s) => ({
          ...s,
          marks_input:
            s.marks_obtained !== null && s.marks_obtained !== undefined ? String(s.marks_obtained) : '',
        }))
      );
      if (res.test?.batch_id) {
        setAnalyticsBatchId(String(res.test.batch_id));
      }
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  }, [selectedTestId, showToast]);

  useEffect(() => {
    loadTestScores();
  }, [loadTestScores]);

  useEffect(() => {
    if (!analyticsBatchId) return;
    api
      .get(`/tests/batch-analytics/${analyticsBatchId}`)
      .then((res) => setAnalytics(res))
      .catch((err) => showToast?.(err.message, 'error'));
  }, [analyticsBatchId, tests, showToast]);

  const computedRows = useMemo(() => {
    const maxMarks = Number(selectedTest?.max_marks || 100);
    const graded = scoreRows
      .filter((r) => r.marks_input !== '' && !Number.isNaN(Number(r.marks_input)))
      .map((r) => ({ student_id: r.student_id, marks: Number(r.marks_input) }))
      .sort((a, b) => b.marks - a.marks);

    const rankMap = new Map();
    let prevMarks = null;
    let prevRank = 0;
    graded.forEach((item, idx) => {
      const rank = item.marks === prevMarks ? prevRank : idx + 1;
      prevMarks = item.marks;
      prevRank = rank;
      rankMap.set(item.student_id, rank);
    });

    return scoreRows.map((r) => {
      const hasMarks = r.marks_input !== '' && !Number.isNaN(Number(r.marks_input));
      const marks = hasMarks ? Number(r.marks_input) : null;
      const pct = hasMarks && maxMarks > 0 ? Math.round((marks / maxMarks) * 1000) / 10 : null;
      return {
        ...r,
        live_percentage: pct,
        live_rank: hasMarks ? rankMap.get(r.student_id) : null,
      };
    });
  }, [scoreRows, selectedTest]);

  const handleCreateTest = async (e) => {
    e.preventDefault();
    setCreatingTest(true);
    try {
      const res = await api.post('/tests', {
        ...testForm,
        batch_id: Number(testForm.batch_id),
        max_marks: Number(testForm.max_marks),
      });
      showToast?.('Test created!');
      setCreateOpen(false);
      await loadBatchesAndTests();
      if (res.test?.id) setSelectedTestId(res.test.id);
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setCreatingTest(false);
    }
  };

  const handleSaveScores = async () => {
    if (!selectedTestId) return;
    setSavingScores(true);
    try {
      await api.post(`/tests/${selectedTestId}/scores`, {
        scores: scoreRows.map((r) => ({
          student_id: r.student_id,
          marks_obtained: r.marks_input === '' ? null : Number(r.marks_input),
          remarks: r.remarks || '',
        })),
      });
      showToast?.('Test marks & ranks saved!');
      await Promise.all([loadTestScores(), loadBatchesAndTests()]);
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setSavingScores(false);
    }
  };

  const handleDeleteTest = async (t) => {
    if (!window.confirm(`Delete test "${t.title}" and all its recorded marks?`)) return;
    try {
      await api.del(`/tests/${t.id}`);
      showToast?.('Test deleted.');
      if (selectedTestId === t.id) setSelectedTestId(null);
      loadBatchesAndTests();
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  };

  const openCreateModal = () => {
    const firstBatch = batches[0];
    setTestForm({
      batch_id: batchFilter !== 'all' ? batchFilter : firstBatch ? String(firstBatch.id) : '',
      title: '',
      subject: firstBatch?.subject || '',
      test_date: getTodayDate(),
      max_marks: '100',
    });
    setCreateOpen(true);
  };

  const chartLabels = analytics.tests.map((t) => t.title);
  const chartSeries = useMemo(() => {
    if (!analytics.tests.length) return [];
    const batchAvgSeries = {
      name: 'Batch Average',
      color: '#8DC6D9',
      points: analytics.tests.map((t) => t.average_percentage),
    };

    const studentSeries = analytics.students
      .filter((s) => chartStudentFilter === 'all' || String(s.student_id) === chartStudentFilter)
      .map((s) => {
        const byTestId = new Map(s.series.map((pt) => [pt.test_id, pt.percentage]));
        return {
          name: s.name,
          points: analytics.tests.map((t) => (byTestId.has(t.id) ? byTestId.get(t.id) : null)),
        };
      });

    return [batchAvgSeries, ...studentSeries];
  }, [analytics, chartStudentFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-dashed border-[rgba(244,241,230,0.3)] pb-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-chalk text-3xl text-[#F4F1E6]">Test Scores &amp; Marksheet</h2>
          <ChalkUnderline className="mt-1 h-2 w-40" />
          <p className="mt-2 text-sm text-[#B8C4B9]">
            Create exams, enter marks with automatic percentage &amp; rank calculation, and chart progress.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-brass inline-flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          <Plus className="h-4 w-4" />
          Create Test
        </button>
      </div>

      {/* Main Split: Tests List + Score Entry */}
      <ScrollReveal>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Test Selector */}
          <div className="space-y-3 lg:col-span-4">
            <div className="slate-card p-4">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                Filter by Batch
              </label>
              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="chalk-input w-full px-3 text-sm"
              >
                <option value="all">All Batches</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>

              <div className="mt-4 space-y-2">
                {tests.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#B8C4B9]">No tests created yet.</p>
                ) : (
                  tests.map((t) => {
                    const active = t.id === selectedTestId;
                    return (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTestId(t.id)}
                        className={`cursor-pointer rounded-lg border p-3.5 transition ${
                          active
                            ? 'border-[#D4AF37] bg-[#D4AF37]/15'
                            : 'border-dashed border-[rgba(244,241,230,0.25)] bg-[#15251E]/65 hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#F4F1E6]">{t.title}</p>
                            <p className="text-xs text-[#B8C4B9]">
                              {t.batch_name} • {t.subject}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTest(t);
                            }}
                            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#B8C4B9] hover:text-[#E8985E]"
                            title="Delete Test"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="font-data mt-2 flex items-center justify-between text-xs text-[#B8C4B9]">
                          <span>
                            {t.test_date} • Max: {t.max_marks}
                          </span>
                          <span className="font-semibold text-[#D4AF37]">
                            {t.average_percentage !== null ? `Avg ${t.average_percentage}%` : 'Ungraded'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right: Marks & Rank Table */}
          <div className="lg:col-span-8">
            <div className="slate-card p-5">
              {selectedTest ? (
                <>
                  <div className="flex flex-col justify-between gap-3 border-b border-dashed border-[rgba(244,241,230,0.28)] pb-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <Award className="h-5 w-5 text-[#D4AF37]" />
                        <h3 className="font-chalk text-2xl text-[#F4F1E6]">{selectedTest.title}</h3>
                      </div>
                      <p className="font-data mt-0.5 text-xs text-[#B8C4B9]">
                        {selectedTest.batch_name} • {selectedTest.subject} • {selectedTest.test_date} • Max Marks:{' '}
                        <span className="font-semibold text-[#F4F1E6]">{selectedTest.max_marks}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveScores}
                      disabled={savingScores || computedRows.length === 0}
                      className="btn-brass inline-flex items-center gap-2 px-4 py-2 text-sm disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      {savingScores ? 'Saving...' : 'Save Marks'}
                    </button>
                  </div>

                  <div className="mt-4 overflow-x-auto">
                    <table className="font-data w-full text-left text-sm">
                      <thead className="border-b border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E]/90 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                        <tr>
                          <th className="px-3 py-3">Student</th>
                          <th className="px-3 py-3">Marks (/{selectedTest.max_marks})</th>
                          <th className="px-3 py-3">Percentage</th>
                          <th className="px-3 py-3">Class Rank</th>
                          <th className="px-3 py-3">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dashed divide-[rgba(244,241,230,0.18)]">
                        {computedRows.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-3 py-8 text-center text-[#B8C4B9]">
                              No active students in this batch.
                            </td>
                          </tr>
                        ) : (
                          computedRows.map((row) => (
                            <tr key={row.student_id}>
                              <td className="px-3 py-3">
                                <p className="font-semibold text-[#F4F1E6]">{row.name}</p>
                                <p className="text-xs text-[#B8C4B9]">{row.grade}</p>
                              </td>
                              <td className="px-3 py-3">
                                <input
                                  type="number"
                                  min="0"
                                  max={selectedTest.max_marks}
                                  step="0.5"
                                  value={row.marks_input}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setScoreRows((prev) =>
                                      prev.map((item) =>
                                        item.student_id === row.student_id
                                          ? { ...item, marks_input: val }
                                          : item
                                      )
                                    );
                                  }}
                                  placeholder="—"
                                  className="chalk-input w-24 px-3 text-sm font-semibold"
                                />
                              </td>
                              <td className="px-3 py-3 font-semibold">
                                {row.live_percentage !== null ? (
                                  <span
                                    className={
                                      row.live_percentage >= 80
                                        ? 'text-[#8FD19E]'
                                        : row.live_percentage >= 50
                                          ? 'text-[#D4AF37]'
                                          : 'text-[#E8985E]'
                                    }
                                  >
                                    {row.live_percentage}%
                                  </span>
                                ) : (
                                  <span className="text-[#B8C4B9]">—</span>
                                )}
                              </td>
                              <td className="px-3 py-3">
                                {row.live_rank ? (
                                  <span
                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                      row.live_rank === 1
                                        ? 'bg-[#D4AF37] text-[#16261F]'
                                        : 'border border-dashed border-[rgba(244,241,230,0.3)] text-[#F4F1E6]'
                                    }`}
                                  >
                                    #{row.live_rank}
                                  </span>
                                ) : (
                                  <span className="text-[#B8C4B9]">—</span>
                                )}
                              </td>
                              <td className="px-3 py-3">
                                <input
                                  type="text"
                                  value={row.remarks || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setScoreRows((prev) =>
                                      prev.map((item) =>
                                        item.student_id === row.student_id
                                          ? { ...item, remarks: val }
                                          : item
                                      )
                                    );
                                  }}
                                  placeholder="Optional feedback"
                                  className="chalk-input w-40 px-3 text-xs"
                                />
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-sm text-[#B8C4B9]">
                  Select or create a test to enter marks and view rankings.
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Progress Over Time Chart */}
      <ScrollReveal delay={80}>
        <section className="slate-card p-5">
          <div className="mb-4 flex flex-col justify-between gap-3 border-b border-dashed border-[rgba(244,241,230,0.28)] pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <TrendingUp className="h-5 w-5 text-[#D4AF37]" />
              <div>
                <h3 className="font-chalk text-2xl text-[#F4F1E6]">
                  Student &amp; Batch Progress Over Time
                </h3>
                <p className="text-xs text-[#B8C4B9]">
                  Compare test percentages across exams for a batch or individual learner.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <select
                value={analyticsBatchId}
                onChange={(e) => {
                  setAnalyticsBatchId(e.target.value);
                  setChartStudentFilter('all');
                }}
                className="chalk-input px-3 text-sm"
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>

              <select
                value={chartStudentFilter}
                onChange={(e) => setChartStudentFilter(e.target.value)}
                className="chalk-input px-3 text-sm"
              >
                <option value="all">All Students + Batch Avg</option>
                {analytics.students.map((s) => (
                  <option key={s.student_id} value={String(s.student_id)}>
                    {s.name} vs Batch Avg
                  </option>
                ))}
              </select>
            </div>
          </div>

          <PerformanceChart labels={chartLabels} seriesList={chartSeries} height={260} />
        </section>
      </ScrollReveal>

      {/* Create Test Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Test / Exam"
        subtitle="Set up an assessment for a batch."
      >
        <form onSubmit={handleCreateTest} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Test Name *
            </label>
            <input
              type="text"
              required
              value={testForm.title}
              onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
              placeholder="e.g., Chapter 4 Quadratic Equations Test"
              className="chalk-input w-full px-3.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                Batch *
              </label>
              <select
                required
                value={testForm.batch_id}
                onChange={(e) => {
                  const b = batches.find((item) => String(item.id) === e.target.value);
                  setTestForm((prev) => ({
                    ...prev,
                    batch_id: e.target.value,
                    subject: b ? b.subject : prev.subject,
                  }));
                }}
                className="chalk-input w-full px-3.5 text-sm"
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                Subject *
              </label>
              <input
                type="text"
                required
                value={testForm.subject}
                onChange={(e) => setTestForm({ ...testForm, subject: e.target.value })}
                placeholder="e.g., Mathematics"
                className="chalk-input w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                Test Date *
              </label>
              <input
                type="date"
                required
                value={testForm.test_date}
                onChange={(e) => setTestForm({ ...testForm, test_date: e.target.value })}
                className="chalk-input font-data w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                Max Marks *
              </label>
              <input
                type="number"
                min="1"
                required
                value={testForm.max_marks}
                onChange={(e) => setTestForm({ ...testForm, max_marks: e.target.value })}
                className="chalk-input font-data w-full px-3.5 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn-chalk-outline px-5 py-2.5 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingTest}
              className="btn-brass px-6 py-2.5 text-sm disabled:opacity-60"
            >
              {creatingTest ? 'Creating...' : 'Create Test'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
