import { Router } from 'express';
import { getDb } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { getTodayDateStr } from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const { status = 'active', batchId, search } = req.query;
  const db = getDb();

  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('s.status = ?');
    params.push(status);
  }
  if (batchId && batchId !== 'all') {
    conditions.push('s.batch_id = ?');
    params.push(Number(batchId));
  }
  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`;
    conditions.push(
      '(LOWER(s.name) LIKE ? OR LOWER(s.parent_name) LIKE ? OR LOWER(s.school_college) LIKE ? OR s.parent_phone LIKE ?)'
    );
    params.push(q, q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const students = db
    .prepare(
      `SELECT s.*, b.name AS batch_name, b.subject AS batch_subject
       FROM students s
       LEFT JOIN batches b ON s.batch_id = b.id
       ${whereClause}
       ORDER BY s.status ASC, s.name ASC`
    )
    .all(...params);

  res.json({ students });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();

  const student = db
    .prepare(
      `SELECT s.*, b.name AS batch_name, b.subject AS batch_subject, b.schedule_days, b.start_time, b.end_time
       FROM students s
       LEFT JOIN batches b ON s.batch_id = b.id
       WHERE s.id = ?`
    )
    .get(id);

  if (!student) {
    return res.status(404).json({ error: 'Student not found' });
  }

  const attendanceStats = db
    .prepare(
      `SELECT
        COUNT(*) AS total_classes,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) AS present_count,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_count,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent_count
       FROM attendance WHERE student_id = ?`
    )
    .get(id);

  const feeHistory = db
    .prepare(
      `SELECT * FROM fee_payments WHERE student_id = ? ORDER BY payment_date DESC, id DESC`
    )
    .all(id);

  const testScores = db
    .prepare(
      `SELECT ts.id, ts.marks_obtained, ts.remarks, t.id AS test_id, t.title, t.subject, t.test_date, t.max_marks,
              ROUND((ts.marks_obtained * 100.0) / t.max_marks, 1) AS percentage
       FROM test_scores ts
       JOIN tests t ON ts.test_id = t.id
       WHERE ts.student_id = ?
       ORDER BY t.test_date ASC, t.id ASC`
    )
    .all(id);

  res.json({
    student,
    attendanceStats,
    feeHistory,
    testScores,
  });
});

router.post('/', (req, res) => {
  const {
    name,
    grade,
    school_college,
    parent_name,
    parent_phone,
    batch_id,
    monthly_fee,
    joining_date,
    notes,
  } = req.body || {};

  if (!name || !grade || !school_college || !parent_name || !parent_phone) {
    return res
      .status(400)
      .json({ error: 'Student name, grade, school/college, parent name, and phone are required' });
  }

  const db = getDb();
  const parsedBatchId = batch_id ? Number(batch_id) : null;
  if (parsedBatchId) {
    const batchExists = db.prepare('SELECT id FROM batches WHERE id = ?').get(parsedBatchId);
    if (!batchExists) {
      return res.status(400).json({ error: 'Selected batch does not exist' });
    }
  }

  const result = db
    .prepare(
      `INSERT INTO students (name, grade, school_college, parent_name, parent_phone, batch_id, monthly_fee, joining_date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(name).trim(),
      String(grade).trim(),
      String(school_college).trim(),
      String(parent_name).trim(),
      String(parent_phone).trim(),
      parsedBatchId,
      Number(monthly_fee) || 0,
      joining_date ? String(joining_date).trim() : getTodayDateStr(),
      String(notes || '').trim()
    );

  const created = db
    .prepare(
      `SELECT s.*, b.name AS batch_name, b.subject AS batch_subject
       FROM students s
       LEFT JOIN batches b ON s.batch_id = b.id
       WHERE s.id = ?`
    )
    .get(result.lastInsertRowid);

  res.status(201).json({ student: created });
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Student not found' });
  }

  const {
    name,
    grade,
    school_college,
    parent_name,
    parent_phone,
    batch_id,
    monthly_fee,
    joining_date,
    notes,
    status,
  } = req.body || {};

  const parsedBatchId =
    batch_id === undefined ? existing.batch_id : batch_id ? Number(batch_id) : null;

  db.prepare(
    `UPDATE students
     SET name = ?, grade = ?, school_college = ?, parent_name = ?, parent_phone = ?,
         batch_id = ?, monthly_fee = ?, joining_date = ?, notes = ?, status = ?
     WHERE id = ?`
  ).run(
    name !== undefined ? String(name).trim() : existing.name,
    grade !== undefined ? String(grade).trim() : existing.grade,
    school_college !== undefined ? String(school_college).trim() : existing.school_college,
    parent_name !== undefined ? String(parent_name).trim() : existing.parent_name,
    parent_phone !== undefined ? String(parent_phone).trim() : existing.parent_phone,
    parsedBatchId,
    monthly_fee !== undefined ? Number(monthly_fee) || 0 : existing.monthly_fee,
    joining_date !== undefined ? String(joining_date).trim() : existing.joining_date,
    notes !== undefined ? String(notes).trim() : existing.notes,
    status !== undefined ? status : existing.status,
    id
  );

  const updated = db
    .prepare(
      `SELECT s.*, b.name AS batch_name, b.subject AS batch_subject
       FROM students s
       LEFT JOIN batches b ON s.batch_id = b.id
       WHERE s.id = ?`
    )
    .get(id);

  res.json({ student: updated });
});

router.patch('/:id/archive', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Student not found' });
  }

  const nextStatus = existing.status === 'active' ? 'archived' : 'active';
  db.prepare('UPDATE students SET status = ? WHERE id = ?').run(nextStatus, id);

  const updated = db
    .prepare(
      `SELECT s.*, b.name AS batch_name, b.subject AS batch_subject
       FROM students s
       LEFT JOIN batches b ON s.batch_id = b.id
       WHERE s.id = ?`
    )
    .get(id);

  res.json({ student: updated });
});

export default router;
