import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Dùng process.cwd() để lấy đường dẫn gốc chính xác
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

// Tạo thư mục nếu chưa tồn tại
if (!fs.existsSync(UPLOAD_DIR)) {
  try {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    console.log(`[System] Created upload directory: ${UPLOAD_DIR}`);
  } catch (err) {
    console.error(`[System] Failed to create upload directory:`, err);
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    // Xử lý tên file để tránh lỗi ký tự đặc biệt
    // Giữ nguyên tên gốc nhưng đảm bảo an toàn utf8
    cb(null, Buffer.from(file.originalname, 'latin1').toString('utf8'));
  }
});

export const upload = multer({ storage: storage });
export { UPLOAD_DIR };