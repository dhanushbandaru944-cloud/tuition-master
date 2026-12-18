import { Router } from 'express';
import { getDb } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const batchId = req.query.batchId && req.query.batchId !== 'all' ? Number(req.query.batchId) : null;
  const category = req.query.category && req.query.category !== 'all' ? String(req.query.category) : null;

  const db = getDb();
  const conditions = [];
  const params = [];

  if (batchId) {
    conditions.push('(n.batch_id = ? OR n.batch_id IS NULL)');
    params.push(batchId);
  }
  if (category) {
    conditions.push('n.category = ?');
    params.push(category);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const notices = db
    .prepare(
      `SELECT n.*, COALESCE(b.name, 'All Batches') AS batch_name
       FROM notices n
       LEFT JOIN batches b ON n.batch_id = b.id
       ${whereClause}
       ORDER BY n.created_at DESC, n.id DESC`
    )
    .all(...params);

  res.json({ notices });
});

router.post('/', (req, res) => {
  const { batch_id, title, category, content, resource_url, due_date } = req.body || {};
  const validCategories = new Set(['Announcement', 'Homework', 'Study Material']);

  if (!title || !content || !validCategories.has(category)) {
    return res
      .status(400)
      .json({ error: 'Title, content, and valid category (Announcement, Homework, Study Material) are required' });
  }

  const db = getDb();
  const parsedBatchId = batch_id ? Number(batch_id) : null;

  const result = db
    .prepare(
      `INSERT INTO notices (batch_id, title, category, content, resource_url, due_date)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      parsedBatchId,
      String(title).trim(),
      category,
      String(content).trim(),
      String(resource_url || '').trim(),
      String(due_date || '').trim()
    );

  const created = db
    .prepare(
      `SELECT n.*, COALESCE(b.name, 'All Batches') AS batch_name
       FROM notices n LEFT JOIN batches b ON n.batch_id = b.id
       WHERE n.id = ?`
    )
    .get(result.lastInsertRowid);

  res.status(201).json({ notice: created });
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM notices WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Notice not found' });
  }

  const { batch_id, title, category, content, resource_url, due_date } = req.body || {};
  const parsedBatchId =
    batch_id === undefined ? existing.batch_id : batch_id ? Number(batch_id) : null;

  db.prepare(
    `UPDATE notices
     SET batch_id = ?, title = ?, category = ?, content = ?, resource_url = ?, due_date = ?
     WHERE id = ?`
  ).run(
    parsedBatchId,
    title !== undefined ? String(title).trim() : existing.title,
    category !== undefined ? category : existing.category,
    content !== undefined ? String(content).trim() : existing.content,
    resource_url !== undefined ? String(resource_url).trim() : existing.resource_url,
    due_date !== undefined ? String(due_date).trim() : existing.due_date,
    id
  );

  const updated = db
    .prepare(
      `SELECT n.*, COALESCE(b.name, 'All Batches') AS batch_name
       FROM notices n LEFT JOIN batches b ON n.batch_id = b.id
       WHERE n.id = ?`
    )
    .get(id);

  res.json({ notice: updated });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id FROM notices WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Notice not found' });
  }

  db.prepare('DELETE FROM notices WHERE id = ?').run(id);
  res.json({ message: 'Notice deleted' });
});

export default router;
