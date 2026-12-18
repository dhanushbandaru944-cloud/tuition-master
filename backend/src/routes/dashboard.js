import { Router } from 'express';
import { getDb } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import {
  computeFeeStatus,
  getCurrentMonthStr,
  getTodayDateStr,
  getWeekdayShort,
  normalizeBatchRow,
} from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const db = getDb();
  const currentMonth = getCurrentMonthStr();
  const todayDate = getTodayDateStr();
  const todayWeekday = getWeekdayShort();

  const activeStudentsRow = db
    .prepare("SELECT COUNT(*) AS count FROM students WHERE status = 'active'")
    .get();
  const totalActiveStudents = Number(activeStudentsRow?.count || 0);

  const batchesRaw = db
    .prepare(
      `SELECT b.*,
        (SELECT COUNT(*) FROM students s WHERE s.batch_id = b.id AND s.status = 'active') AS active_students_count
       FROM batches b
       WHERE b.is_active = 1
       ORDER BY b.start_time ASC`
    )
    .all();

  const allActiveBatches = batchesRaw.map(normalizeBatchRow);
  const todaysClasses = allActiveBatches.filter((b) => b.schedule_days.includes(todayWeekday));

  // Monthly fees collected & pending dues
  const feeStudents = db
    .prepare(
      `SELECT s.id, s.name, s.monthly_fee, s.parent_phone, b.name AS batch_name
       FROM students s
       LEFT JOIN batches b ON s.batch_id = b.id
       WHERE s.status = 'active' AND substr(s.joining_date, 1, 7) <= ?`
    )
    .all(currentMonth);

  const monthPayments = db
    .prepare(
      `SELECT student_id, COALESCE(SUM(amount_paid), 0) AS total_paid
       FROM fee_payments
       WHERE billing_month = ?
       GROUP BY student_id`
    )
    .all(currentMonth);

  const paidMap = new Map(monthPayments.map((r) => [r.student_id, Number(r.total_paid)]));

  let monthlyExpectedFees = 0;
  let monthlyFeesCollected = 0;
  let pendingFeeDues = 0;
  let pendingStudentsCount = 0;

  for (const s of feeStudents) {
    const fee = Number(s.monthly_fee) || 0;
    const paid = paidMap.get(s.id) || 0;
    const balance = Math.max(0, fee - paid);
    monthlyExpectedFees += fee;
    monthlyFeesCollected += paid;
    pendingFeeDues += balance;
    if (computeFeeStatus(fee, paid) !== 'Paid') {
      pendingStudentsCount += 1;
    }
  }

  const recentPayments = db
    .prepare(
      `SELECT fp.id, fp.receipt_number, fp.amount_paid, fp.payment_mode, fp.payment_date, fp.billing_month,
              s.name AS student_name, b.name AS batch_name
       FROM fee_payments fp
       JOIN students s ON fp.student_id = s.id
       LEFT JOIN batches b ON s.batch_id = b.id
       ORDER BY fp.payment_date DESC, fp.id DESC
       LIMIT 5`
    )
    .all();

  const attendanceRows = db
    .prepare(
      `SELECT s.id AS student_id, s.name, b.name AS batch_name,
              COUNT(a.id) AS total_classes,
              SUM(CASE WHEN a.status IN ('present', 'late') THEN 1 ELSE 0 END) AS attended_classes
       FROM students s
       LEFT JOIN batches b ON s.batch_id = b.id
       LEFT JOIN attendance a ON a.student_id = s.id AND a.date LIKE ?
       WHERE s.status = 'active'
       GROUP BY s.id`
    )
    .all(`${currentMonth}%`);

  const lowAttendanceStudents = attendanceRows
    .map((r) => {
      const total = Number(r.total_classes) || 0;
      const attended = Number(r.attended_classes) || 0;
      const pct = total > 0 ? Math.round((attended / total) * 1000) / 10 : null;
      return {
        student_id: r.student_id,
        name: r.name,
        batch_name: r.batch_name,
        total_classes: total,
        attended_classes: attended,
        attendance_percentage: pct,
      };
    })
    .filter((s) => s.attendance_percentage !== null && s.attendance_percentage < 75)
    .sort((a, b) => a.attendance_percentage - b.attendance_percentage)
    .slice(0, 5);

  const recentNotices = db
    .prepare(
      `SELECT n.id, n.title, n.category, n.due_date, n.created_at,
              COALESCE(b.name, 'All Batches') AS batch_name
       FROM notices n
       LEFT JOIN batches b ON n.batch_id = b.id
       ORDER BY n.created_at DESC, n.id DESC
       LIMIT 4`
    )
    .all();

  res.json({
    todayDate,
    todayWeekday,
    currentMonth,
    metrics: {
      totalActiveStudents,
      todaysClassesCount: todaysClasses.length,
      monthlyFeesCollected,
      monthlyExpectedFees,
      pendingFeeDues,
      pendingStudentsCount,
    },
    todaysClasses,
    recentPayments,
    lowAttendanceStudents,
    recentNotices,
  });
});

export default router;
