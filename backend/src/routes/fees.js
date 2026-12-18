import { Router } from 'express';
import { getDb, runTransaction } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { computeFeeStatus, getCurrentMonthStr, getTodayDateStr } from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

function generateReceiptNumber(db, paymentDate) {
  const year = String(paymentDate || getTodayDateStr()).slice(0, 4);
  const prefix = `TM-${year}-`;
  const lastRow = db
    .prepare('SELECT receipt_number FROM fee_payments WHERE receipt_number LIKE ? ORDER BY id DESC LIMIT 1')
    .get(`${prefix}%`);

  let nextSeq = 1;
  if (lastRow && lastRow.receipt_number) {
    const parts = lastRow.receipt_number.split('-');
    const parsed = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(parsed)) {
      nextSeq = parsed + 1;
    }
  }
  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

router.get('/summary', (req, res) => {
  const month = String(req.query.month || getCurrentMonthStr());
  const batchId = req.query.batchId && req.query.batchId !== 'all' ? Number(req.query.batchId) : null;
  const statusFilter = req.query.status && req.query.status !== 'all' ? String(req.query.status) : null;

  const db = getDb();
  const conditions = ["s.status = 'active'", 'substr(s.joining_date, 1, 7) <= ?'];
  const params = [month];

  if (batchId) {
    conditions.push('s.batch_id = ?');
    params.push(batchId);
  }

  const students = db
    .prepare(
      `SELECT s.id AS student_id, s.name, s.grade, s.school_college, s.parent_name, s.parent_phone,
              s.monthly_fee, s.joining_date, s.batch_id, b.name AS batch_name, b.subject AS batch_subject
       FROM students s
       LEFT JOIN batches b ON s.batch_id = b.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY s.name ASC`
    )
    .all(...params);

  const payments = db
    .prepare(
      `SELECT fp.* FROM fee_payments fp
       WHERE fp.billing_month = ?
       ORDER BY fp.payment_date DESC, fp.id DESC`
    )
    .all(month);

  const paymentsByStudent = new Map();
  for (const p of payments) {
    if (!paymentsByStudent.has(p.student_id)) {
      paymentsByStudent.set(p.student_id, []);
    }
    paymentsByStudent.get(p.student_id).push(p);
  }

  let items = students.map((s) => {
    const studentPayments = paymentsByStudent.get(s.student_id) || [];
    const totalPaid = studentPayments.reduce((sum, p) => sum + Number(p.amount_paid), 0);
    const monthlyFee = Number(s.monthly_fee) || 0;
    const balance = Math.max(0, monthlyFee - totalPaid);
    const feeStatus = computeFeeStatus(monthlyFee, totalPaid);

    return {
      student_id: s.student_id,
      name: s.name,
      grade: s.grade,
      parent_name: s.parent_name,
      parent_phone: s.parent_phone,
      batch_id: s.batch_id,
      batch_name: s.batch_name,
      batch_subject: s.batch_subject,
      billing_month: month,
      monthly_fee: monthlyFee,
      total_paid: totalPaid,
      balance,
      fee_status: feeStatus,
      payments: studentPayments,
    };
  });

  const totals = items.reduce(
    (acc, item) => {
      acc.expected += item.monthly_fee;
      acc.collected += item.total_paid;
      acc.pending += item.balance;
      if (item.fee_status === 'Paid') acc.paidCount += 1;
      else if (item.fee_status === 'Partial') acc.partialCount += 1;
      else acc.overdueCount += 1;
      return acc;
    },
    { expected: 0, collected: 0, pending: 0, paidCount: 0, partialCount: 0, overdueCount: 0 }
  );

  if (statusFilter) {
    items = items.filter((item) => item.fee_status.toLowerCase() === statusFilter.toLowerCase());
  }

  res.json({ month, totals, records: items });
});

router.post('/payments', (req, res) => {
  const { student_id, billing_month, amount_paid, payment_mode, payment_date, notes } = req.body || {};

  const parsedStudentId = Number(student_id);
  const amount = Number(amount_paid);
  const validModes = new Set(['Cash', 'UPI', 'Bank Transfer']);

  if (!parsedStudentId || !billing_month || !amount || amount <= 0 || !validModes.has(payment_mode)) {
    return res.status(400).json({
      error: 'Valid student_id, billing_month (YYYY-MM), positive amount_paid, and payment_mode (Cash, UPI, Bank Transfer) are required',
    });
  }

  const db = getDb();
  const student = db.prepare('SELECT id, name FROM students WHERE id = ?').get(parsedStudentId);
  if (!student) {
    return res.status(404).json({ error: 'Student not found' });
  }

  const pDate = String(payment_date || getTodayDateStr()).trim();
  const createdPayment = runTransaction((txDb) => {
    const receiptNumber = generateReceiptNumber(txDb, pDate);
    const result = txDb
      .prepare(
        `INSERT INTO fee_payments (receipt_number, student_id, billing_month, amount_paid, payment_mode, payment_date, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        receiptNumber,
        parsedStudentId,
        String(billing_month).trim(),
        amount,
        payment_mode,
        pDate,
        String(notes || '').trim()
      );

    return txDb.prepare('SELECT * FROM fee_payments WHERE id = ?').get(result.lastInsertRowid);
  });

  res.status(201).json({ payment: createdPayment });
});

router.get('/payments/:id/receipt', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();

  const payment = db
    .prepare(
      `SELECT fp.*, s.name AS student_name, s.grade, s.school_college, s.parent_name, s.parent_phone, s.monthly_fee,
              b.name AS batch_name, b.subject AS batch_subject
       FROM fee_payments fp
       JOIN students s ON fp.student_id = s.id
       LEFT JOIN batches b ON s.batch_id = b.id
       WHERE fp.id = ?`
    )
    .get(id);

  if (!payment) {
    return res.status(404).json({ error: 'Payment receipt not found' });
  }

  const monthPaidRow = db
    .prepare(
      `SELECT COALESCE(SUM(amount_paid), 0) AS total_paid_for_month
       FROM fee_payments
       WHERE student_id = ? AND billing_month = ?`
    )
    .get(payment.student_id, payment.billing_month);

  const totalPaidForMonth = Number(monthPaidRow?.total_paid_for_month || 0);
  const balanceRemaining = Math.max(0, Number(payment.monthly_fee) - totalPaidForMonth);

  res.json({
    receipt: {
      ...payment,
      total_paid_for_month: totalPaidForMonth,
      balance_remaining: balanceRemaining,
      fee_status: computeFeeStatus(payment.monthly_fee, totalPaidForMonth),
    },
  });
});

router.delete('/payments/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id FROM fee_payments WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Payment record not found' });
  }

  db.prepare('DELETE FROM fee_payments WHERE id = ?').run(id);
  res.json({ message: 'Payment record deleted' });
});

export default router;
