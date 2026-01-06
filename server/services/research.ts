import { Router, Request, Response } from 'express';
import { db } from '../storage.js';
import { Competitor } from '../../shared/types.js';

const router = Router();
const COLLECTION = 'competitors';

// ==========================================
// 1. GET ALL: Lấy danh sách đối thủ
// ==========================================
router.get('/competitors', async (req: Request, res: Response) => {
  try {
    const competitors = await db.getAll<Competitor>(COLLECTION);
    // Sắp xếp theo ngày cập nhật mới nhất (tùy chọn)
    const sorted = competitors.sort((a: any, b: any) => 
      new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()
    );
    res.json({ success: true, data: sorted });
  } catch (error) {
    console.error("Get Error:", error);
    res.json({ success: true, data: [] });
  }
});

// ==========================================
// 2. CREATE: Thêm kênh đối thủ thủ công
// ==========================================
router.post('/competitors', async (req: Request, res: Response) => {
  try {
    const { name, channelUrl, contentDirection, notableIdeas } = req.body;

    // Validate dữ liệu bắt buộc
    if (!name || !channelUrl) {
      return res.status(400).json({ 
        success: false, 
        message: 'Vui lòng nhập Tên kênh và Đường dẫn kênh.' 
      });
    }

    const newCompetitor: Competitor = {
      id: Date.now(), // Tạo ID dựa trên timestamp
      name,
      channelUrl,
      // Các trường nhập tay (cho phép rỗng)
      contentDirection: contentDirection || '', 
      notableIdeas: notableIdeas || '',
      // Các trường chỉ số cũ (để 0 hoặc null vì không còn cào nữa)
      followers: 0,
      avgViews: 0,
      engagementRate: 0,
      topContent: [],
      lastUpdated: new Date().toISOString()
    };

    await db.create(COLLECTION, newCompetitor);
    res.json({ success: true, data: newCompetitor });

  } catch (error: any) {
    console.error("Create Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// 3. UPDATE: Sửa thông tin kênh
// ==========================================
router.put('/competitors/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, channelUrl, contentDirection, notableIdeas } = req.body;
    const numericId = parseInt(id);

    // Kiểm tra tồn tại
    const competitors = await db.getAll<Competitor>(COLLECTION);
    const existingComp = competitors.find(c => c.id === numericId);

    if (!existingComp) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy kênh này.' });
    }

    // Cập nhật dữ liệu (Giữ nguyên ID, cập nhật nội dung mới)
    const updatedCompetitor: Competitor = {
      ...existingComp, // Giữ lại các trường cũ nếu có
      name: name || existingComp.name,
      channelUrl: channelUrl || existingComp.channelUrl,
      contentDirection: contentDirection !== undefined ? contentDirection : existingComp.contentDirection,
      notableIdeas: notableIdeas !== undefined ? notableIdeas : existingComp.notableIdeas,
      lastUpdated: new Date().toISOString()
    };

    await db.update(COLLECTION, numericId, updatedCompetitor);
    res.json({ success: true, data: updatedCompetitor });

  } catch (error: any) {
    console.error("Update Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// 4. DELETE: Xóa kênh đối thủ
// ==========================================
router.delete('/competitors/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const numericId = parseInt(id);

    // Giả định hàm db.delete có tồn tại trong module storage của bạn
    // Nếu db của bạn không có hàm delete, bạn cần dùng getAll -> filter bỏ item -> save lại file
    if (db.delete) {
        await db.delete(COLLECTION, numericId);
    } else {
        // Fallback nếu storage.js chưa có hàm delete (Manual delete)
        const competitors = await db.getAll<Competitor>(COLLECTION);
        const filtered = competitors.filter(c => c.id !== numericId);
        // Lưu ý: Đây là cách hack nếu db không hỗ trợ delete trực tiếp.
        // Tốt nhất bạn nên thêm hàm delete vào file storage.js
        // Ở đây giả sử db.write hoặc cơ chế tương tự, hoặc báo lỗi nếu không hỗ trợ
        return res.status(501).json({ success: false, message: 'DB chưa hỗ trợ xóa (cần thêm hàm delete vào storage.js)' });
    }
    
    res.json({ success: true, message: 'Đã xóa thành công' });

  } catch (error: any) {
    console.error("Delete Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Giữ lại Fake Trends nếu bạn vẫn cần API này để frontend không bị lỗi 404
router.get('/trends', (req, res) => {
  res.json({ success: true, data: [] }); // Trả về mảng rỗng hoặc fake data tùy bạn
});

export const researchRouter = router;