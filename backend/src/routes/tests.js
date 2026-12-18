import { Router } from 'express';
import { getDb, runTransaction } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { getTodayDateStr } from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const batchId = req.query.batchId && req.query.batchId !== 'all' ? Number(req.query.batchId) : null;
  const db = getDb();

  const conditions = [];
  const params = [];
  if (batchId) {
    conditions.push('t.batch_id = ?');
    params.push(batchId);
  }
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const tests = db
    .prepare(
      `SELECT t.*, b.name AS batch_name,
              COUNT(ts.id) AS graded_count,
              ROUND(AVG((ts.marks_obtained * 100.0) / t.max_marks), 1) AS average_percentage,
              MAX(ts.marks_obtained) AS highest_marks
       FROM tests t
       JOIN batches b ON t.batch_id = b.id
       LEFT JOIN test_scores ts ON ts.test_id = t.id
       ${whereClause}
       GROUP BY t.id
       ORDER BY t.test_date DESC, t.id DESC`
    )
    .all(...params);

  res.json({ tests });
});

router.post('/', (req, res) => {
  const { batch_id, title, subject, test_date, max_marks } = req.body || {};
  const parsedBatchId = Number(batch_id);
  const parsedMax = Number(max_marks);

  if (!parsedBatchId || !title || !subject || !parsedMax || parsedMax <= 0) {
    return res
      .status(400)
      .json({ error: 'batch_id, title, subject, and positive max_marks are required' });
  }

  const db = getDb();
  const batch = db.prepare('SELECT id FROM batches WHERE id = ?').get(parsedBatchId);
  if (!batch) {
    return res.status(404).json({ error: 'Batch not found' });
  }

  const result = db
    .prepare(
      `INSERT INTO tests (batch_id, title, subject, test_date, max_marks)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      parsedBatchId,
      String(title).trim(),
      String(subject).trim(),
      String(test_date || getTodayDateStr()).trim(),
      parsedMax
    );

  const created = db
    .prepare(
      `SELECT t.*, b.name AS batch_name, 0 AS graded_count, NULL AS average_percentage, NULL AS highest_marks
       FROM tests t JOIN batches b ON t.batch_id = b.id WHERE t.id = ?`
    )
    .get(result.lastInsertRowid);

  res.status(201).json({ test: created });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id FROM tests WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Test not found' });
  }

  db.prepare('DELETE FROM tests WHERE id = ?').run(id);
  res.json({ message: 'Test deleted' });
});

router.get('/:id/scores', (req, res) => {
  const testId = Number(req.params.id);
  const db = getDb();

  const test = db
    .prepare(
      `SELECT t.*, b.name AS batch_name
       FROM tests t JOIN batches b ON t.batch_id = b.id
       WHERE t.id = ?`
    )
    .get(testId);

  if (!test) {
    return res.status(404).json({ error: 'Test not found' });
  }

  const rows = db
    .prepare(
      `SELECT s.id AS student_id, s.name, s.grade,
              ts.id AS score_id, ts.marks_obtained, ts.remarks
       FROM students s
       LEFT JOIN test_scores ts ON ts.student_id = s.id AND ts.test_id = ?
       WHERE s.batch_id = ? AND s.status = 'active'
       ORDER BY s.name ASC`
    )
    .all(testId, test.batch_id);

  // Compute ranks for graded students using standard competition ranking (1, 2, 2, 4)
  const graded = rows
    .filter((r) => r.marks_obtained !== null && r.marks_obtained !== undefined)
    .sort((a, b) => Number(b.marks_obtained) - Number(a.marks_obtained));

  const rankByStudent = new Map();
  let lastMarks = null;
  let lastRank = 0;
  graded.forEach((entry, idx) => {
    const marks = Number(entry.marks_obtained);
    const rank = marks === lastMarks ? lastRank : idx + 1;
    lastMarks = marks;
    lastRank = rank;
    rankByStudent.set(entry.student_id, rank);
  });

  const scores = rows.map((r) => {
    const hasScore = r.marks_obtained !== null && r.marks_obtained !== undefined;
    const marks = hasScore ? Number(r.marks_obtained) : null;
    const percentage = hasScore
      ? Math.round((marks / Number(test.max_marks)) * 1000) / 10
      : null;

    return {
      student_id: r.student_id,
      name: r.name,
      grade: r.grade,
      marks_obtained: marks,
      percentage,
      rank: hasScore ? rankByStudent.get(r.student_id) : null,
      remarks: r.remarks || '',
    };
  });

  res.json({ test, scores });
});

router.post('/:id/scores', (req, res) => {
  const testId = Number(req.params.id);
  const { scores } = req.body || {};

  if (!Array.isArray(scores)) {
    return res.status(400).json({ error: 'scores array is required' });
  }

  const db = getDb();
  const test = db.prepare('SELECT id, max_marks FROM tests WHERE id = ?').get(testId);
  if (!test) {
    return res.status(404).json({ error: 'Test not found' });
  }

  for (const s of scores) {
    if (!s.student_id) {
      return res.status(400).json({ error: 'Each entry must include student_id' });
    }
    if (s.marks_obtained !== null && s.marks_obtained !== '' && s.marks_obtained !== undefined) {
      const m = Number(s.marks_obtained);
      if (Number.isNaN(m) || m < 0 || m > Number(test.max_marks)) {
        return res
          .status(400)
          .json({ error: `Marks must be between 0 and ${test.max_marks}` });
      }
    }
  }

  runTransaction((txDb) => {
    const upsertStmt = txDb.prepare(
      `INSERT INTO test_scores (test_id, student_id, marks_obtained, remarks)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(test_id, student_id)
       DO UPDATE SET marks_obtained = excluded.marks_obtained, remarks = excluded.remarks`
    );
    const deleteStmt = txDb.prepare('DELETE FROM test_scores WHERE test_id = ? AND student_id = ?');

    for (const s of scores) {
      if (s.marks_obtained === null || s.marks_obtained === '' || s.marks_obtained === undefined) {
        deleteStmt.run(testId, Number(s.student_id));
      } else {
        upsertStmt.run(
          testId,
          Number(s.student_id),
          Number(s.marks_obtained),
          String(s.remarks || '').trim()
        );
      }
    }
  });

  res.json({ message: 'Scores saved successfully' });
});

router.get('/batch-analytics/:batchId', (req, res) => {
  const batchId = Number(req.params.batchId);
  const db = getDb();

  const tests = db
    .prepare(
      `SELECT t.id, t.title, t.subject, t.test_date, t.max_marks,
              ROUND(AVG((ts.marks_obtained * 100.0) / t.max_marks), 1) AS average_percentage
       FROM tests t
       LEFT JOIN test_scores ts ON ts.test_id = t.id
       WHERE t.batch_id = ?
       GROUP BY t.id
       ORDER BY t.test_date ASC, t.id ASC`
    )
    .all(batchId);

  const studentRows = db
    .prepare(
      `SELECT s.id AS student_id, s.name,
              t.id AS test_id, t.title AS test_title, t.test_date,
              ROUND((ts.marks_obtained * 100.0) / t.max_marks, 1) AS percentage,
              ts.marks_obtained, t.max_marks
       FROM students s
       JOIN test_scores ts ON ts.student_id = s.id
       JOIN tests t ON ts.test_id = t.id
       WHERE s.batch_id = ? AND s.status = 'active'
       ORDER BY t.test_date ASC, t.id ASC`
    )
    .all(batchId);

  const studentMap = new Map();
  for (const row of studentRows) {
    if (!studentMap.has(row.student_id)) {
      studentMap.set(row.student_id, {
        student_id: row.student_id,
        name: row.name,
        series: [],
      });
    }
    studentMap.get(row.student_id).series.push({
      test_id: row.test_id,
      test_title: row.test_title,
      test_date: row.test_date,
      percentage: row.percentage,
      marks_obtained: row.marks_obtained,
      max_marks: row.max_marks,
    });
  }

  res.json({
    tests,
    students: Array.from(studentMap.values()),
  });
});

export default router;
