import React, { useState, useEffect, useRef } from 'react';
import { 
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area 
} from 'recharts';
import { Upload, FileText, Download, CheckCircle2, Zap, Plus, MonitorPlay, Camera } from 'lucide-react';
import axios from 'axios';
import html2canvas from 'html2canvas';
import { Card, Button, Badge, Input } from '../components/UI';
import { LoadingSpinner } from '../components/Icons';
import { TikTokChannel } from '../../../shared/types';

export default function MyChannel() {
  const [channels, setChannels] = useState<TikTokChannel[]>([]);
  const [activeChannelId, setActiveChannelId] = useState<string>('');
  const [data, setData] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null); // Ref để chụp ảnh

  // 1. Load Channels
  useEffect(() => {
    axios.get('/api/tiktok/channels').then(res => {
      if (res.data.success && res.data.data.length > 0) {
        setChannels(res.data.data);
        setActiveChannelId(res.data.data[0].id); // Auto select first channel
      }
    });
  }, []);

  // 2. Load Stats when Channel changes
  useEffect(() => {
    if (activeChannelId) fetchStats(activeChannelId);
  }, [activeChannelId]);

  const fetchStats = async (channelId: string) => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/tiktok/stats/${channelId}`);
      if (res.data.success) {
        setData(res.data.data || []);
        setInsights(res.data.insights || []);
      }
    } catch (err) {
      console.error("Lỗi tải stats:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', e.target.files[0]);

    try {
      const res = await axios.post(`/api/tiktok/upload/${activeChannelId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        alert('Upload thành công!');
        fetchStats(activeChannelId);
      }
    } catch (err) {
      alert('Lỗi upload. File CSV không đúng định dạng.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddChannel = async () => {
    const name = prompt("Nhập tên kênh TikTok mới:");
    if (name) {
      const res = await axios.post('/api/tiktok/channels', { name });
      if (res.data.success) {
        setChannels([...channels, res.data.data]);
        setActiveChannelId(res.data.data.id);
      }
    }
  };

  const handleDownloadChart = async () => {
    if (chartRef.current) {
      const canvas = await html2canvas(chartRef.current);
      const link = document.createElement('a');
      link.download = `Chart_${activeChannelId}_${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <div className="space-y-6">
      {/* CHANNEL TABS */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 border-b border-slate-200">
        {channels.map(channel => (
          <button
            key={channel.id}
            onClick={() => setActiveChannelId(channel.id)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap
              ${activeChannelId === channel.id 
                ? 'bg-slate-900 text-white shadow-md' 
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}
            `}
          >
            <img src={channel.avatar} className="w-5 h-5 rounded-full" alt="" />
            {channel.name}
          </button>
        ))}
        <button 
          onClick={handleAddChannel}
          className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-indigo-600 hover:bg-indigo-50 border border-dashed border-indigo-200"
        >
          <Plus size={16} /> Thêm kênh
        </button>
      </div>

      {/* HEADER & UPLOAD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <span className="bg-black text-white p-2 rounded-lg"><MonitorPlay size={20}/></span>
            {channels.find(c => c.id === activeChannelId)?.name || 'Kênh TikTok'}
          </h2>
          <p className="text-slate-500 mt-1">Quản lý hiệu suất & phân tích dữ liệu</p>
        </div>
        
        <div className="flex items-center gap-3">
          {data.length > 0 && (
            <Button variant="outline" onClick={handleDownloadChart}>
              <Camera size={18} className="mr-2"/> Lưu ảnh biểu đồ
            </Button>
          )}
          <div className="relative">
            <input 
              type="file" 
              accept=".csv" 
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Button disabled={uploading} className={uploading ? "opacity-70" : ""}>
              {uploading ? 'Đang xử lý...' : <><Upload size={18} className="mr-2"/> Upload CSV</>}
            </Button>
          </div>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          {data.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* CHART SECTION */}
              <div className="lg:col-span-2 space-y-6">
                <div ref={chartRef} className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="flex justify-between items-center mb-4 px-2">
                    <h3 className="font-bold text-slate-700">Biểu đồ Tăng trưởng</h3>
                    <Badge>30 ngày gần nhất</Badge>
                  </div>
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="rawDate" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
                        <YAxis yAxisId="left" orientation="left" stroke="#f43f5e" tick={{fontSize: 10}} axisLine={false} />
                        <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{fontSize: 10}} axisLine={false} />
                        <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                        <Legend />
                        <Area yAxisId="left" type="monotone" dataKey="videoViews" name="Lượt xem" fill="url(#colorViews)" stroke="#f43f5e" strokeWidth={2} />
                        <Line yAxisId="right" type="monotone" dataKey="likes" name="Lượt thích" stroke="#10b981" strokeWidth={2} dot={false} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* INSIGHTS SECTION */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Zap size={18} className="text-amber-500 fill-amber-500" /> AI Insights
                </h3>
                {insights.map((insight: any) => (
                  <div key={insight.id} className="p-4 rounded-xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant={insight.priority === 'high' ? 'danger' : 'warning'} className="text-[10px] uppercase">
                        {insight.category}
                      </Badge>
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm">{insight.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{insight.description}</p>
                    <div className="mt-3 bg-indigo-50 p-2 rounded-lg text-xs font-medium text-indigo-700">
                      💡 Tip: {insight.actionableTip}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-400">
                <FileText size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Kênh này chưa có dữ liệu</h3>
              <p className="text-slate-500 mb-6">Hãy tải lên file Overview.csv từ TikTok Analytics</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}