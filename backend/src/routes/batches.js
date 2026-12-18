import { Router } from 'express';
import { getDb } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { normalizeBatchRow, parseScheduleDays } from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT b.*,
        (SELECT COUNT(*) FROM students s WHERE s.batch_id = b.id AND s.status = 'active') AS active_students_count
       FROM batches b
       ORDER BY b.is_active DESC, b.start_time ASC, b.name ASC`
    )
    .all();

  res.json({ batches: rows.map(normalizeBatchRow) });
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT b.*,
        (SELECT COUNT(*) FROM students s WHERE s.batch_id = b.id AND s.status = 'active') AS active_students_count
       FROM batches b WHERE b.id = ?`
    )
    .get(Number(req.params.id));

  if (!row) {
    return res.status(404).json({ error: 'Batch not found' });
  }
  res.json({ batch: normalizeBatchRow(row) });
});

router.post('/', (req, res) => {
  const {
    name,
    subject,
    grade_level,
    schedule_days,
    start_time,
    end_time,
    default_monthly_fee,
    room_or_mode,
  } = req.body || {};

  if (!name || !subject || !grade_level || !start_time || !end_time) {
    return res
      .status(400)
      .json({ error: 'Name, subject, grade level, start time, and end time are required' });
  }

  const days = parseScheduleDays(schedule_days);
  if (days.length === 0) {
    return res.status(400).json({ error: 'Select at least one day of the week' });
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO batches (name, subject, grade_level, schedule_days, start_time, end_time, default_monthly_fee, room_or_mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(name).trim(),
      String(subject).trim(),
      String(grade_level).trim(),
      JSON.stringify(days),
      String(start_time).trim(),
      String(end_time).trim(),
      Number(default_monthly_fee) || 0,
      String(room_or_mode || 'Offline Classroom').trim()
    );

  const created = db
    .prepare(
      `SELECT b.*, 0 AS active_students_count FROM batches b WHERE b.id = ?`
    )
    .get(result.lastInsertRowid);

  res.status(201).json({ batch: normalizeBatchRow(created) });
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM batches WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Batch not found' });
  }

  const {
    name,
    subject,
    grade_level,
    schedule_days,
    start_time,
    end_time,
    default_monthly_fee,
    room_or_mode,
    is_active,
  } = req.body || {};

  const days = schedule_days !== undefined ? parseScheduleDays(schedule_days) : parseScheduleDays(existing.schedule_days);
  if (days.length === 0) {
    return res.status(400).json({ error: 'Select at least one day of the week' });
  }

  db.prepare(
    `UPDATE batches
     SET name = ?, subject = ?, grade_level = ?, schedule_days = ?, start_time = ?, end_time = ?,
         default_monthly_fee = ?, room_or_mode = ?, is_active = ?
     WHERE id = ?`
  ).run(
    name !== undefined ? String(name).trim() : existing.name,
    subject !== undefined ? String(subject).trim() : existing.subject,
    grade_level !== undefined ? String(grade_level).trim() : existing.grade_level,
    JSON.stringify(days),
    start_time !== undefined ? String(start_time).trim() : existing.start_time,
    end_time !== undefined ? String(end_time).trim() : existing.end_time,
    default_monthly_fee !== undefined ? Number(default_monthly_fee) || 0 : existing.default_monthly_fee,
    room_or_mode !== undefined ? String(room_or_mode).trim() : existing.room_or_mode,
    is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
    id
  );

  const updated = db
    .prepare(
      `SELECT b.*,
        (SELECT COUNT(*) FROM students s WHERE s.batch_id = b.id AND s.status = 'active') AS active_students_count
       FROM batches b WHERE b.id = ?`
    )
    .get(id);

  res.json({ batch: normalizeBatchRow(updated) });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id FROM batches WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Batch not found' });
  }

  db.prepare('DELETE FROM batches WHERE id = ?').run(id);
  res.json({ message: 'Batch deleted successfully' });
});

export default router;
