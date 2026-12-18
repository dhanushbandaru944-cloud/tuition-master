import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initSchema } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import batchRoutes from './routes/batches.js';
import studentRoutes from './routes/students.js';
import attendanceRoutes from './routes/attendance.js';
import feeRoutes from './routes/fees.js';
import testRoutes from './routes/tests.js';
import noticeRoutes from './routes/notices.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Initialize SQLite schema & auto-seed sample data on first run
initSchema();
seedDatabase({ reset: false });

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'tuition-master-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/notices', noticeRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, _next) => {
  console.error('Unhandled API error:', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Tuition Master backend running at http://localhost:${PORT}`);
});
