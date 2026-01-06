import { Router, Request, Response } from 'express';
import fs from 'fs';
import { parse } from 'csv-parse';
import { upload } from '../utils/upload.js';
import { db } from '../storage.js';
import { parseVietnameseDate, cleanNumber } from '../utils/csvHelpers.js';
import { TikTokMetric, InsightCard, TikTokChannel } from '../../shared/types.js';

const router = Router();
const CHANNELS_COLLECTION = 'channels';
const INSIGHTS_COLLECTION = 'tiktok_insights';

// Helper tạo Insight
function generateInsights(data: TikTokMetric[], channelId: string): InsightCard[] {
  if (!data || data.length < 2) return [];
  
  // Tìm video có view cao nhất
  let maxViewItem = data[0];
  for (const item of data) {
    if (item.videoViews > maxViewItem.videoViews) maxViewItem = item;
  }

  return [{
    id: Date.now(),
    channelId,
    category: 'performance',
    title: 'Video Viral Phát Hiện!',
    description: `Ngày ${new Date(maxViewItem.date).toLocaleDateString('vi-VN')} đạt ${maxViewItem.videoViews.toLocaleString()} views.`,
    actionableTip: 'Phân tích nhạc nền và chủ đề ngày này để làm phần 2.',
    priority: 'high'
  }];
}

// --- API: LẤY DANH SÁCH KÊNH ---
router.get('/channels', async (req, res) => {
  try {
    // Thay db.read -> db.getAll
    const channels = await db.getAll<TikTokChannel>(CHANNELS_COLLECTION);
    
    // Nếu chưa có kênh nào, tạo kênh mặc định
    if (channels.length === 0) {
      const defaultChannel: TikTokChannel = {
        id: 'default_channel',
        name: 'Daisy Interior',
        platform: 'tiktok',
        avatar: 'https://ui-avatars.com/api/?name=Daisy&background=f43f5e&color=fff'
      };
      // Thay db.write -> db.create
      await db.create(CHANNELS_COLLECTION, defaultChannel);
      return res.json({ success: true, data: [defaultChannel] });
    }
    
    res.json({ success: true, data: channels });
  } catch (error) {
    console.error("[TikTok API] Get Channels Error:", error);
    res.json({ success: true, data: [] });
  }
});

// --- API: TẠO KÊNH MỚI ---
router.post('/channels', async (req, res) => {
  try {
    const { name } = req.body;
    
    const newChannel: TikTokChannel = {
      id: `channel_${Date.now()}`,
      name: name || 'Kênh Mới',
      platform: 'tiktok',
      avatar: `https://ui-avatars.com/api/?name=${name || 'New'}&background=random`
    };

    // Thay logic push mảng thủ công -> db.create
    await db.create(CHANNELS_COLLECTION, newChannel);
    
    res.json({ success: true, data: newChannel });
  } catch (error: any) {
    console.error("[TikTok API] Create Channel Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// --- API: UPLOAD CSV ---
router.post('/upload/:channelId', upload.single('file'), (req: Request, res: Response) => {
  const { channelId } = req.params;
  
  if (!req.file) return res.status(400).json({ success: false, message: 'Thiếu file CSV' });

  const results: TikTokMetric[] = [];
  
  fs.createReadStream(req.file.path)
    .pipe(parse({
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true
    }))
    .on('data', (row: any) => {
      try {
        const dateRaw = row['Date'] || row['date'] || row['Thời gian'];
        if (dateRaw) {
          results.push({
            date: parseVietnameseDate(dateRaw).toISOString(),
            rawDate: dateRaw,
            videoViews: cleanNumber(row['Video Views'] || row['video views'] || 0),
            profileViews: cleanNumber(row['Profile Views'] || 0),
            likes: cleanNumber(row['Likes'] || 0),
            comments: cleanNumber(row['Comments'] || 0),
            shares: cleanNumber(row['Shares'] || 0)
          });
        }
      } catch (e) { /* Ignore bad rows */ }
    })
    .on('end', async () => {
      // 1. Lưu data kênh
      results.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      // Dùng setAll để ghi đè toàn bộ dữ liệu của kênh này
      const dataCollection = `tiktok_data_${channelId}`;
      await db.setAll(dataCollection, results);
      
      // 2. Cập nhật Insight
      if (results.length > 0) {
        const newInsights = generateInsights(results, channelId);
        
        // Lấy insight cũ
        const allInsights = await db.getAll<InsightCard>(INSIGHTS_COLLECTION);
        // Lọc bỏ insight cũ của kênh này
        const otherInsights = allInsights.filter(i => i.channelId !== channelId);
        // Ghi lại toàn bộ
        await db.setAll(INSIGHTS_COLLECTION, [...otherInsights, ...newInsights]);

        res.json({ success: true, count: results.length, insights: newInsights });
      } else {
        res.json({ success: true, count: 0, insights: [] });
      }
    })
    .on('error', (err) => {
      console.error("CSV Error:", err);
      res.status(500).json({ success: false, message: 'Lỗi đọc file CSV' });
    });
});

// --- API: LẤY STATS ---
router.get('/stats/:channelId', async (req, res) => {
  try {
    const { channelId } = req.params;
    
    // Thay db.read -> db.getAll
    const metrics = await db.getAll<TikTokMetric>(`tiktok_data_${channelId}`);
    const allInsights = await db.getAll<InsightCard>(INSIGHTS_COLLECTION);
    
    const channelInsights = allInsights.filter(i => i.channelId === channelId);

    const totalViews = metrics.reduce((s, i) => s + (Number(i.videoViews) || 0), 0);
    const totalLikes = metrics.reduce((s, i) => s + (Number(i.likes) || 0), 0);

    res.json({
      success: true,
      data: metrics,
      insights: channelInsights,
      summary: { totalViews, totalLikes }
    });
  } catch (error) {
    res.json({ success: true, data: [], insights: [], summary: { totalViews: 0, totalLikes: 0 } });
  }
});

export const tiktokRouter = router;