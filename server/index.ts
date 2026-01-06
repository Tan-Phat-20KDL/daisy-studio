import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { UPLOAD_DIR } from './utils/upload.js';

// Import Services
import { authRouter } from './services/auth.js';
import { tiktokRouter } from './services/tiktok.js';
import { researchRouter } from './services/research.js';
import { apiRouter as contentRouter } from './services/api.js';
import { taskRouter } from './services/tasks.js';
import { dashboardRouter } from './services/dashboard.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Tăng giới hạn upload
app.use('/uploads', express.static(UPLOAD_DIR));

// Logging Middleware (Để biết request nào đang chạy)
app.use((req, res, next) => {
  console.log(`[REQ] ${req.method} ${req.url}`);
  next();
});

// Routes Registration
app.use('/api/auth', authRouter);
app.use('/api/tiktok', tiktokRouter);
app.use('/api/research', researchRouter);
app.use('/api/contents', contentRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/dashboard', dashboardRouter);

// Root Check
app.get('/', (req, res) => {
  res.send('Daisy Studio API v2.2 - System Healthy');
});

// --- QUAN TRỌNG: GLOBAL ERROR HANDLER ---
// Bắt tất cả các lỗi không mong muốn để Server KHÔNG BAO GIỜ SẬP
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("🔥 [CRITICAL ERROR]:", err);
  res.status(500).json({ 
    success: false, 
    message: 'Internal Server Error', 
    error: err.message || 'Unknown error'
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════════╗
  ║  🌼 DAISY STUDIO SERVER STARTED                  ║
  ║  🚀 Port: ${PORT}                                   ║
  ║  📂 Root: ${process.cwd()}                       ║
  ╚══════════════════════════════════════════════════╝
  `);
});