import { Router, Request, Response } from 'express';
import { db } from '../storage.js';
import { ContentItem } from '../../shared/types.js';

export const apiRouter = Router();
const COLLECTION = 'contents';

// LẤY TẤT CẢ
apiRouter.get('/', async (req: Request, res: Response) => {
  try {
    // Thay db.read -> db.getAll
    const items = await db.getAll<ContentItem>(COLLECTION);
    res.json({ success: true, data: items });
  } catch (error) {
    console.error("[Content API] Get Error:", error);
    res.json({ success: true, data: [] });
  }
});

// LẤY THEO LOẠI (Filter)
apiRouter.get('/:type', async (req: Request, res: Response) => {
  try {
    const { type } = req.params;
    const items = await db.getAll<ContentItem>(COLLECTION);
    
    // Filter an toàn
    const filtered = items.filter(item => item.type === type);
    res.json({ success: true, data: filtered });
  } catch (error) {
    console.error(`[Content API] Filter Error (${req.params.type}):`, error);
    res.json({ success: true, data: [] });
  }
});

// TẠO MỚI
apiRouter.post('/', async (req: Request, res: Response) => {
  try {
    const newItem: ContentItem = {
      ...req.body,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Thay db.read/write -> db.create
    // Hàm create của Storage mới sẽ tự động thêm vào đầu và ghi file an toàn
    await db.create(COLLECTION, newItem);
    
    res.status(201).json({ success: true, data: newItem });
  } catch (error) {
    console.error("[Content API] Create Error:", error);
    res.status(500).json({ success: false, message: 'Lỗi lưu nội dung' });
  }
});

// CẬP NHẬT
apiRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updates = req.body;

    // Thay logic tìm index thủ công -> db.update
    const updatedItem = await db.update<ContentItem>(COLLECTION, id, {
      ...updates,
      updatedAt: new Date().toISOString()
    });

    if (updatedItem) {
      res.json({ success: true, data: updatedItem });
    } else {
      res.status(404).json({ success: false, message: 'Không tìm thấy nội dung' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi cập nhật" });
  }
});

// XÓA
apiRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    // Thay logic filter thủ công -> db.delete
    const success = await db.delete(COLLECTION, id);
    
    if (success) {
      res.json({ success: true, message: 'Deleted' });
    } else {
      res.status(404).json({ success: false, message: "Không tìm thấy để xóa" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi xóa" });
  }
});