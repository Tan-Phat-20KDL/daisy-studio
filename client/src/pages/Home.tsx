import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { Lightbulb, BarChart2, Search, BookOpen, Radio, ArrowUp, ArrowRight } from 'lucide-react';
import { Card, Button, Badge } from '../components/UI';
import { ContentItem } from '../../../shared/types';

// Gọi API lấy thống kê
interface DashboardStats {
  total: number;
  ideas: number;
  insights: number;
  research: number;
  notes: number;
  channel: number;
  recent: ContentItem[];
}

export default function Home({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch dữ liệu từ API
  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        if (data.success) setStats(data.data);
      })
      .catch(err => console.error("Lỗi tải stats:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-10 text-center text-slate-500">Đang tải dữ liệu tổng quan...</div>;
  if (!stats) return <div className="p-10 text-center text-rose-500">Không thể tải dữ liệu. Hãy kiểm tra Server.</div>;

  // Cấu hình dữ liệu biểu đồ
  const chartData = [
    { name: 'Ý tưởng', count: stats.ideas, color: '#f59e0b' }, // Amber
    { name: 'Insights', count: stats.insights, color: '#8b5cf6' }, // Violet
    { name: 'Nghiên cứu', count: stats.research, color: '#10b981' }, // Emerald
    { name: 'Kênh', count: stats.channel, color: '#f43f5e' }, // Rose
    { name: 'Ghi chú', count: stats.notes, color: '#6366f1' }, // Indigo
  ];

  return (
    <div className="space-y-8">
      {/* 1. Header Section */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Tổng quan hệ thống</h2>
        <p className="text-slate-500 mt-1">Chào mừng quay lại! Dưới đây là tình hình hoạt động của Daisy Studio.</p>
      </div>

      {/* 2. Stat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Tổng Ý Tưởng" 
          value={stats.ideas} 
          icon={Lightbulb} 
          color="text-amber-500" 
          bg="bg-amber-50"
          trend="+12%" 
        />
        <StatCard 
          title="Báo Cáo Insight" 
          value={stats.insights} 
          icon={BarChart2} 
          color="text-purple-500" 
          bg="bg-purple-50"
          trend="+5%" 
        />
        <StatCard 
          title="Thị Trường" 
          value={stats.research} 
          icon={Search} 
          color="text-emerald-500" 
          bg="bg-emerald-50"
          trend="+8%" 
        />
        <StatCard 
          title="Kênh Của Tôi" 
          value={stats.channel} 
          icon={Radio} 
          color="text-rose-500" 
          bg="bg-rose-50"
          trend="Ổn định" 
        />
      </div>

      {/* 3. Charts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <Card className="lg:col-span-2 min-h-[400px]" title="Phân bố nội dung">
          <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={50}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Recent Activity List */}
        <Card title="Hoạt động gần đây" className="lg:col-span-1">
          <div className="space-y-4 mt-2">
            {stats.recent.length === 0 ? (
              <p className="text-sm text-slate-400 italic">Chưa có hoạt động nào.</p>
            ) : (
              stats.recent.map((item) => (
                <div key={item.id} className="group flex items-start gap-3 pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                  <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${getTypeColor(item.type)}`} />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-slate-800 truncate group-hover:text-indigo-600 transition-colors cursor-pointer">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{item.description || 'Không có mô tả'}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge className="text-[10px] px-1.5 py-0">
                        {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                      </Badge>
                      <span className="text-[10px] text-slate-400 capitalize">{item.type.replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
            
            <Button variant="ghost" size="sm" className="w-full text-indigo-600 mt-2" onClick={() => onNavigate('idea')}>
              Xem tất cả <ArrowRight size={14} className="ml-1" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

// Helper Components
function StatCard({ title, value, icon: Icon, color, bg, trend }: any) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-2">{value}</h3>
        </div>
        <div className={`p-3 rounded-lg ${bg} ${color}`}>
          <Icon size={24} />
        </div>
      </div>
      <div className="mt-4 flex items-center text-sm">
        <span className="text-emerald-600 font-medium flex items-center">
          <ArrowUp size={14} className="mr-1" /> {trend}
        </span>
        <span className="text-slate-400 ml-2">so với tháng trước</span>
      </div>
    </div>
  );
}

function getTypeColor(type: string) {
  switch (type) {
    case 'idea': return 'bg-amber-500';
    case 'insight': return 'bg-purple-500';
    case 'market_research': return 'bg-emerald-500';
    case 'my_channel': return 'bg-rose-500';
    default: return 'bg-indigo-500';
  }
}