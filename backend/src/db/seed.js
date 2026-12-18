import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'node:url';
import { getDb, initSchema, runTransaction } from './database.js';
import { getCurrentMonthStr, getTodayDateStr, getWeekdayShort } from '../utils/helpers.js';

function formatDateOffset(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getPreviousMonthStr(currentMonth) {
  const [y, m] = currentMonth.split('-').map(Number);
  const prev = new Date(y, m - 2, 1);
  return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
}

export function seedDatabase({ reset = false } = {}) {
  initSchema();
  const db = getDb();

  if (reset) {
    runTransaction((txDb) => {
      txDb.exec(`
        DELETE FROM test_scores;
        DELETE FROM tests;
        DELETE FROM fee_payments;
        DELETE FROM attendance;
        DELETE FROM notices;
        DELETE FROM students;
        DELETE FROM batches;
        DELETE FROM users;
      `);
    });
  } else {
    const existingUser = db.prepare('SELECT id FROM users LIMIT 1').get();
    if (existingUser) {
      return false;
    }
  }

  const todayDate = getTodayDateStr();
  const currentMonth = getCurrentMonthStr();
  const prevMonth = getPreviousMonthStr(currentMonth);
  const todayWeekday = getWeekdayShort();

  // Ensure today's weekday is included in at least 2 batches so "Today's Classes" always displays sample classes
  const mathsDays = Array.from(new Set(['Mon', 'Wed', 'Fri', todayWeekday]));
  const physicsDays = Array.from(new Set(['Tue', 'Thu', 'Sat', todayWeekday]));
  const scienceDays = ['Mon', 'Thu'];
  const englishDays = ['Wed', 'Sat'];

  runTransaction((txDb) => {
    const passwordHash = bcrypt.hashSync('admin123', 10);
    txDb
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run('Prof. Rajesh Sharma', 'tutor@tuitionmaster.com', passwordHash, 'tutor');

    const insertBatch = txDb.prepare(
      `INSERT INTO batches (name, subject, grade_level, schedule_days, start_time, end_time, default_monthly_fee, room_or_mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const b1 = insertBatch.run(
      'Class 10 Maths',
      'Mathematics',
      'Class 10',
      JSON.stringify(mathsDays),
      '16:30',
      '18:00',
      1500,
      'Room A - Ground Floor'
    ).lastInsertRowid;

    const b2 = insertBatch.run(
      'Class 12 Physics & JEE',
      'Physics',
      'Class 12',
      JSON.stringify(physicsDays),
      '18:15',
      '19:45',
      2500,
      'Hall B - Smart Board'
    ).lastInsertRowid;

    const b3 = insertBatch.run(
      'Class 9 Science Foundation',
      'Science',
      'Class 9',
      JSON.stringify(scienceDays),
      '15:00',
      '16:15',
      1200,
      'Room A - Ground Floor'
    ).lastInsertRowid;

    const b4 = insertBatch.run(
      'Evening English & Grammar',
      'English',
      'Class 8 - 10',
      JSON.stringify(englishDays),
      '19:00',
      '20:00',
      1000,
      'Online + Hybrid'
    ).lastInsertRowid;

    const insertStudent = txDb.prepare(
      `INSERT INTO students (name, grade, school_college, parent_name, parent_phone, batch_id, monthly_fee, joining_date, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const s1 = insertStudent.run(
      'Aarav Mehta',
      'Class 10',
      'Delhi Public School',
      'Sanjay Mehta',
      '+919820112233',
      b1,
      1500,
      `${prevMonth}-01`,
      'Strong in algebra, needs geometry practice.',
      'active'
    ).lastInsertRowid;

    const s2 = insertStudent.run(
      'Ananya Iyer',
      'Class 10',
      'National Public School',
      'Ramesh Iyer',
      '+919845098765',
      b1,
      1500,
      `${prevMonth}-01`,
      'Consistent top scorer.',
      'active'
    ).lastInsertRowid;

    const s3 = insertStudent.run(
      'Rohan Kulkarni',
      'Class 10',
      'Kendriya Vidyalaya',
      'Prakash Kulkarni',
      '+919765432109',
      b1,
      1500,
      `${prevMonth}-05`,
      'Missed a few sessions due to sports meet.',
      'active'
    ).lastInsertRowid;

    const s4 = insertStudent.run(
      'Sneha Verma',
      'Class 10',
      'St. Xavier High School',
      'Anil Verma',
      '+919811223344',
      b1,
      1500,
      `${prevMonth}-02`,
      'Prefers extra doubt-clearing after class.',
      'active'
    ).lastInsertRowid;

    const s5 = insertStudent.run(
      'Kabir Malhotra',
      'Class 12',
      'Modern Junior College',
      'Vikram Malhotra',
      '+919900112244',
      b2,
      2500,
      `${prevMonth}-01`,
      'Preparing for JEE Mains & Advanced.',
      'active'
    ).lastInsertRowid;

    const s6 = insertStudent.run(
      'Diya Nair',
      'Class 12',
      'Fergusson Junior College',
      'Meera Nair',
      '+919823456789',
      b2,
      2500,
      `${prevMonth}-01`,
      'Very attentive in numericals.',
      'active'
    ).lastInsertRowid;

    const s7 = insertStudent.run(
      'Vivaan Joshi',
      'Class 12',
      'Bishops Junior College',
      'Nitin Joshi',
      '+919898765432',
      b2,
      2500,
      `${prevMonth}-03`,
      'Needs regular attendance follow-up.',
      'active'
    ).lastInsertRowid;

    const s8 = insertStudent.run(
      'Ishita Gupta',
      'Class 9',
      'Ryan International School',
      'Deepak Gupta',
      '+919711223355',
      b3,
      1200,
      `${prevMonth}-04`,
      'Interested in Science Olympiad.',
      'active'
    ).lastInsertRowid;

    // Archived student sample
    insertStudent.run(
      'Aditya Deshmukh',
      'Class 9',
      'Symbiosis School',
      'Suresh Deshmukh',
      '+919850123456',
      b4,
      1000,
      `${prevMonth}-01`,
      'Relocated to another city.',
      'archived'
    );

    // Seed Attendance records for current month
    const insertAttendance = txDb.prepare(
      `INSERT INTO attendance (student_id, batch_id, date, status, remarks)
       VALUES (?, ?, ?, ?, ?)`
    );

    const b1Dates = [
      `${currentMonth}-02`,
      `${currentMonth}-04`,
      `${currentMonth}-06`,
      `${currentMonth}-09`,
      `${currentMonth}-11`,
      `${currentMonth}-13`,
    ].filter((d) => d <= todayDate);

    // Ensure at least 4 dates even if today is early in the month
    const sampleB1Dates =
      b1Dates.length >= 4
        ? b1Dates
        : [formatDateOffset(-8), formatDateOffset(-6), formatDateOffset(-4), formatDateOffset(-2)];

    sampleB1Dates.forEach((d, idx) => {
      insertAttendance.run(s1, b1, d, 'present', '');
      insertAttendance.run(s2, b1, d, idx === 2 ? 'late' : 'present', idx === 2 ? '5 mins late' : '');
      // Give Rohan Kulkarni low attendance (< 75%)
      insertAttendance.run(s3, b1, d, idx % 2 === 0 ? 'absent' : 'present', idx % 2 === 0 ? 'Sports practice' : '');
      insertAttendance.run(s4, b1, d, idx === 4 ? 'absent' : 'present', '');
    });

    const b2Dates = [formatDateOffset(-9), formatDateOffset(-7), formatDateOffset(-5), formatDateOffset(-3), formatDateOffset(-1)];
    b2Dates.forEach((d, idx) => {
      insertAttendance.run(s5, b2, d, 'present', '');
      insertAttendance.run(s6, b2, d, 'present', '');
      // Give Vivaan Joshi low attendance (40% or 60%)
      insertAttendance.run(s7, b2, d, idx < 3 ? 'absent' : 'present', idx < 3 ? 'Family travel' : '');
    });

    // Seed Fee Payments (Paid, Partial, Overdue)
    const insertFee = txDb.prepare(
      `INSERT INTO fee_payments (receipt_number, student_id, billing_month, amount_paid, payment_mode, payment_date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    const yr = currentMonth.slice(0, 4);
    // Previous month full payments
    insertFee.run(`TM-${yr}-0001`, s1, prevMonth, 1500, 'UPI', `${prevMonth}-05`, 'Paid via GPay');
    insertFee.run(`TM-${yr}-0002`, s2, prevMonth, 1500, 'Bank Transfer', `${prevMonth}-04`, 'NEFT cleared');
    insertFee.run(`TM-${yr}-0003`, s5, prevMonth, 2500, 'Cash', `${prevMonth}-07`, 'Cash paid at desk');

    // Current month varied statuses
    insertFee.run(`TM-${yr}-0004`, s1, currentMonth, 1500, 'UPI', formatDateOffset(-5), 'Full monthly fee'); // Paid
    insertFee.run(`TM-${yr}-0005`, s2, currentMonth, 1500, 'UPI', formatDateOffset(-4), 'PhonePe transfer'); // Paid
    insertFee.run(`TM-${yr}-0006`, s3, currentMonth, 800, 'Cash', formatDateOffset(-2), 'First installment'); // Partial (800 / 1500)
    // s4 Overdue (0 / 1500)
    insertFee.run(`TM-${yr}-0007`, s5, currentMonth, 2500, 'Bank Transfer', formatDateOffset(-3), 'IMPS settled'); // Paid
    insertFee.run(`TM-${yr}-0008`, s6, currentMonth, 1500, 'UPI', formatDateOffset(-1), 'Partial payment'); // Partial (1500 / 2500)
    // s7 Overdue (0 / 2500)
    insertFee.run(`TM-${yr}-0009`, s8, currentMonth, 1200, 'Cash', formatDateOffset(-6), 'Full fee'); // Paid

    // Seed Tests & Scores for performance tracking + progress charts
    const insertTest = txDb.prepare(
      `INSERT INTO tests (batch_id, title, subject, test_date, max_marks)
       VALUES (?, ?, ?, ?, ?)`
    );
    const insertScore = txDb.prepare(
      `INSERT INTO test_scores (test_id, student_id, marks_obtained, remarks)
       VALUES (?, ?, ?, ?)`
    );

    const t1 = insertTest.run(b1, 'Quadratic Equations Unit Test', 'Mathematics', formatDateOffset(-28), 50).lastInsertRowid;
    insertScore.run(t1, s1, 41, 'Good accuracy');
    insertScore.run(t1, s2, 46, 'Top rank');
    insertScore.run(t1, s3, 31, 'Needs revision');
    insertScore.run(t1, s4, 38, 'Steady work');

    const t2 = insertTest.run(b1, 'Trigonometry Mid-Term', 'Mathematics', formatDateOffset(-14), 100).lastInsertRowid;
    insertScore.run(t2, s1, 86, 'Great improvement');
    insertScore.run(t2, s2, 94, 'Excellent');
    insertScore.run(t2, s3, 68, 'Improved from last test');
    insertScore.run(t2, s4, 81, 'Well done');

    const t3 = insertTest.run(b1, 'Coordinate Geometry Quiz', 'Mathematics', formatDateOffset(-3), 40).lastInsertRowid;
    insertScore.run(t3, s1, 36, 'Very strong');
    insertScore.run(t3, s2, 39, 'Consistent leader');
    insertScore.run(t3, s3, 29, 'Keep practicing');
    insertScore.run(t3, s4, 34, 'Good progress');

    const t4 = insertTest.run(b2, 'Electrostatics & Gauss Law', 'Physics', formatDateOffset(-18), 100).lastInsertRowid;
    insertScore.run(t4, s5, 84, 'Strong concepts');
    insertScore.run(t4, s6, 89, 'Top score');
    insertScore.run(t4, s7, 62, 'Review numericals');

    const t5 = insertTest.run(b2, 'Current Electricity JEE Mock', 'Physics', formatDateOffset(-4), 100).lastInsertRowid;
    insertScore.run(t5, s5, 91, 'Excellent speed');
    insertScore.run(t5, s6, 91, 'Tied for 1st');
    insertScore.run(t5, s7, 71, 'Noticeable improvement');

    // Seed Notices & Study Materials
    const insertNotice = txDb.prepare(
      `INSERT INTO notices (batch_id, title, category, content, resource_url, due_date)
       VALUES (?, ?, ?, ?, ?, ?)`
    );

    insertNotice.run(
      b1,
      'Trigonometry Formula Sheet & Practice Set',
      'Study Material',
      'Download and revise all trigonometric identities before Friday problem-solving session. Solve Exercise 8.4 Questions 1 to 10.',
      'https://ncert.nic.in/textbook.php',
      formatDateOffset(3)
    );
    insertNotice.run(
      b2,
      'JEE Electrostatics DPP #04',
      'Homework',
      'Complete Daily Practice Paper #04 (25 MCQs + 5 Integer type) and bring your doubt list to the next class.',
      'https://jeemain.nta.nic.in/',
      formatDateOffset(2)
    );
    insertNotice.run(
      null,
      'Parent-Teacher Progress Review This Saturday',
      'Announcement',
      'One-on-one 10-minute progress review slots with parents will be held this Saturday from 10:00 AM to 1:00 PM.',
      '',
      formatDateOffset(4)
    );
    insertNotice.run(
      b3,
      'Laws of Motion Summary Slides',
      'Study Material',
      'Short revision notes covering Newtons three laws, momentum conservation, and free-body diagrams.',
      'https://phet.colorado.edu/',
      ''
    );
  });

  return true;
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  const reset = process.argv.includes('--reset');
  const seeded = seedDatabase({ reset });
  console.log(
    seeded
      ? 'Database initialized and seeded with sample Tuition Master data.'
      : 'Database already contains data. Pass --reset to wipe and re-seed.'
  );
}
