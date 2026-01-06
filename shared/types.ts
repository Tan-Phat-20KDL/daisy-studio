/**
 * DAISY STUDIO - SHARED TYPES (FINAL VERSION)
 * File này định nghĩa cấu trúc dữ liệu chuẩn cho toàn bộ dự án.
 */

// 1. User System
export interface User {
  id: string;
  username: string;
  password?: string;
  displayName: string;
  role: 'admin' | 'editor' | 'viewer';
  avatar?: string;
}

// 2. TikTok Analytics
export interface TikTokMetric {
  date: string;
  rawDate: string;
  videoViews: number;
  profileViews: number;
  likes: number;
  comments: number;
  shares: number;
}

export interface TikTokChannel {
  id: string;
  name: string;
  platform: 'tiktok';
  avatar: string;
}

// 3. AI Insights
export interface InsightCard {
  id: number;
  channelId?: string;
  category: 'performance' | 'content_idea' | 'market_trend' | 'upload_alert';
  title: string;
  description: string;
  actionableTip: string;
  priority: 'high' | 'medium' | 'low';
}

// 4. Content (Note, Idea...)
export type ContentType = 'idea' | 'insight' | 'market_research' | 'my_channel' | 'note';

export interface ContentItem {
  id: number;
  type: ContentType;
  title: string;
  description: string;
  content: string;
  status: 'draft' | 'published' | 'archived';
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

// 5. Tasks (Việc cần làm)
export interface Task {
  id: number;
  title: string;
  deadline: string;
  isCompleted: boolean;
  priority: 'high' | 'normal';
}

// 6. Market Research (Đối thủ)
export interface Competitor {
  id: number;
  name: string;
  channelUrl: string;
  
  // --- THÊM 2 DÒNG NÀY ---
  contentDirection?: string; // Dấu ? nghĩa là có thể có hoặc không (để tránh lỗi dữ liệu cũ)
  notableIdeas?: string;
  // -----------------------

  // Các trường cũ (nên thêm dấu ? nếu bạn định cho phép để trống/không nhập)
  followers?: number;
  avgViews?: number;
  engagementRate?: number;
  topContent?: string[];
  
  lastUpdated: string;
}

export const APP_CONFIG = {
  APP_NAME: "Daisy Studio",
  WELCOME_MSG: "Welcome Công Chúa - Daisy Duyên Nguyễn",
  UPLOAD_DIR: "uploads"
};