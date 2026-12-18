import { Router } from 'express';
import { getDb, runTransaction } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { getCurrentMonthStr, getTodayDateStr } from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const batchId = Number(req.query.batchId);
  const date = String(req.query.date || getTodayDateStr());

  if (!batchId) {
    return res.status(400).json({ error: 'batchId is required' });
  }

  const db = getDb();
  const batch = db.prepare('SELECT id, name, subject FROM batches WHERE id = ?').get(batchId);
  if (!batch) {
    return res.status(404).json({ error: 'Batch not found' });
  }

  const rows = db
    .prepare(
      `SELECT s.id AS student_id, s.name, s.grade, s.parent_name, s.parent_phone,
              a.id AS attendance_id, a.status, a.remarks
       FROM students s
       LEFT JOIN attendance a
         ON a.student_id = s.id AND a.batch_id = ? AND a.date = ?
       WHERE s.batch_id = ? AND s.status = 'active'
       ORDER BY s.name ASC`
    )
    .all(batchId, date, batchId);

  res.json({
    batch,
    date,
    records: rows.map((r) => ({
      student_id: r.student_id,
      name: r.name,
      grade: r.grade,
      parent_name: r.parent_name,
      parent_phone: r.parent_phone,
      status: r.status || null,
      remarks: r.remarks || '',
    })),
  });
});

router.post('/bulk', (req, res) => {
  const { batchId, date, records } = req.body || {};
  const parsedBatchId = Number(batchId);
  const dateStr = String(date || getTodayDateStr()).trim();

  if (!parsedBatchId || !Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ error: 'batchId, date, and non-empty records array are required' });
  }

  const validStatuses = new Set(['present', 'absent', 'late']);
  for (const rec of records) {
    if (!rec.student_id || !validStatuses.has(rec.status)) {
      return res.status(400).json({ error: 'Each record must have student_id and valid status (present, absent, late)' });
    }
  }

  const db = getDb();
  const batch = db.prepare('SELECT id FROM batches WHERE id = ?').get(parsedBatchId);
  if (!batch) {
    return res.status(404).json({ error: 'Batch not found' });
  }

  runTransaction((txDb) => {
    const stmt = txDb.prepare(
      `INSERT INTO attendance (student_id, batch_id, date, status, remarks)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(student_id, batch_id, date)
       DO UPDATE SET status = excluded.status, remarks = excluded.remarks`
    );

    for (const rec of records) {
      stmt.run(
        Number(rec.student_id),
        parsedBatchId,
        dateStr,
        rec.status,
        String(rec.remarks || '').trim()
      );
    }
  });

  res.json({ message: 'Attendance saved successfully', count: records.length, date: dateStr });
});

router.get('/summary', (req, res) => {
  const month = String(req.query.month || getCurrentMonthStr());
  const batchId = req.query.batchId && req.query.batchId !== 'all' ? Number(req.query.batchId) : null;
  const maxPercentage =
    req.query.maxPercentage !== undefined && req.query.maxPercentage !== ''
      ? Number(req.query.maxPercentage)
      : null;

  const db = getDb();
  const conditions = ["s.status = 'active'"];
  const params = [`${month}%`];

  if (batchId) {
    conditions.push('s.batch_id = ?');
    params.push(batchId);
  }

  const rows = db
    .prepare(
      `SELECT s.id AS student_id, s.name, s.grade, s.parent_name, s.parent_phone,
              b.id AS batch_id, b.name AS batch_name,
              COUNT(a.id) AS total_classes,
              SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present_count,
              SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late_count,
              SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent_count
       FROM students s
       LEFT JOIN batches b ON s.batch_id = b.id
       LEFT JOIN attendance a ON a.student_id = s.id AND a.date LIKE ?
       WHERE ${conditions.join(' AND ')}
       GROUP BY s.id
       ORDER BY s.name ASC`
    )
    .all(...params);

  let summary = rows.map((r) => {
    const total = Number(r.total_classes) || 0;
    const present = Number(r.present_count) || 0;
    const late = Number(r.late_count) || 0;
    const absent = Number(r.absent_count) || 0;
    const attended = present + late;
    const percentage = total > 0 ? Math.round((attended / total) * 1000) / 10 : null;
    return {
      student_id: r.student_id,
      name: r.name,
      grade: r.grade,
      parent_name: r.parent_name,
      parent_phone: r.parent_phone,
      batch_id: r.batch_id,
      batch_name: r.batch_name,
      total_classes: total,
      present_count: present,
      late_count: late,
      absent_count: absent,
      attendance_percentage: percentage,
    };
  });

  if (maxPercentage !== null && !Number.isNaN(maxPercentage)) {
    summary = summary.filter(
      (item) => item.attendance_percentage !== null && item.attendance_percentage < maxPercentage
    );
  }

  res.json({ month, summary });
});

export default router;
