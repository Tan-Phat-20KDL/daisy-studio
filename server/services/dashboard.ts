import { Router, Request, Response } from 'express';
import { db } from '../storage.js';
import { TikTokMetric, TikTokChannel, Task } from '../../shared/types.js';
import { startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';

const router = Router();

router.get('/summary', async (req: Request, res: Response) => {
  try {
    // 1. GET DATA TỪ DB MỚI
    const [tasks, channels] = await Promise.all([
      db.getAll<Task>('tasks'),
      db.getAll<TikTokChannel>('channels')
    ]);

    // Pending Tasks Count
    const pendingTasks = tasks.filter(t => !t.isCompleted).length;

    // Aggregating Metrics
    let allMetrics: TikTokMetric[] = [];
    
    // Dùng Promise.all để đọc song song các file data của từng kênh -> Tăng tốc độ
    const metricsPromises = channels.map(channel => 
      db.getAll<TikTokMetric>(`tiktok_data_${channel.id}`)
    );
    
    const metricsResults = await Promise.all(metricsPromises);
    metricsResults.forEach(metrics => {
      if (metrics && metrics.length > 0) {
        allMetrics = [...allMetrics, ...metrics];
      }
    });

    // 2. CHECK EMPTY DATA
    const defaultRes = {
      weeklyVideos: 0,
      growthRate: 0,
      performance: 'Chưa có data',
      followersEst: '0',
      pendingTasks
    };

    if (allMetrics.length === 0) {
      return res.json({ success: true, data: defaultRes });
    }

    // 3. CALCULATION LOGIC (SAFE WRAPPED)
    try {
      // Sort
      allMetrics.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      const now = new Date();
      const startWeek = startOfWeek(now, { weekStartsOn: 1 });
      const endWeek = endOfWeek(now, { weekStartsOn: 1 });

      // Count Videos This Week
      const videosThisWeek = allMetrics.filter(m => {
        try {
          return isWithinInterval(new Date(m.date), { start: startWeek, end: endWeek });
        } catch { return false; }
      }).length;

      // Slice Data for Growth
      const last7DaysData = allMetrics.slice(-7);
      const prev7DaysData = allMetrics.slice(-14, -7);

      // Helper Safe Sum
      const sum = (arr: any[], key: string) => arr.reduce((acc, item) => acc + (Number(item[key]) || 0), 0);

      const viewsLast7 = sum(last7DaysData, 'videoViews');
      const viewsPrev7 = sum(prev7DaysData, 'videoViews');

      let growthRate = 0;
      if (viewsPrev7 > 0) {
        growthRate = ((viewsLast7 - viewsPrev7) / viewsPrev7) * 100;
      } else if (viewsLast7 > 0) {
        growthRate = 100;
      }

      // Performance
      const totalView = sum(allMetrics, 'videoViews');
      const totalAction = sum(allMetrics, 'likes') + sum(allMetrics, 'shares') + sum(allMetrics, 'comments');
      const engagementRate = totalView > 0 ? (totalAction / totalView) * 100 : 0;

      let performanceLabel = 'Trung bình';
      if (engagementRate > 10) performanceLabel = 'Xuất sắc 🔥';
      else if (engagementRate > 5) performanceLabel = 'Tốt 🚀';
      else if (engagementRate < 2) performanceLabel = 'Cần cải thiện ⚠️';

      res.json({
        success: true,
        data: {
          weeklyVideos: videosThisWeek,
          growthRate: parseFloat(growthRate.toFixed(1)),
          performance: performanceLabel,
          followersEst: `+${Math.floor(viewsLast7 / 500).toLocaleString()}`,
          pendingTasks
        }
      });

    } catch (calcError) {
      console.error("[Dashboard] Calculation Error:", calcError);
      res.json({ success: true, data: defaultRes });
    }

  } catch (error) {
    console.error("[Dashboard] Critical Error:", error);
    // Luôn trả về 200 OK với data rỗng để Frontend không báo lỗi đỏ
    res.json({ 
      success: true, 
      data: { weeklyVideos: 0, growthRate: 0, performance: 'Lỗi Hệ Thống', followersEst: '0', pendingTasks: 0 } 
    });
  }
});

export const dashboardRouter = router;