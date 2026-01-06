import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Button, Input, Badge } from '../components/UI';
import { DaisyLogo } from '../components/Icons';
import { User, Task } from '../../../shared/types';
import { Sparkles, TrendingUp, Users, Video, Plus, Check, Clock, Trash2, BellRing, ArrowUp, ArrowDown } from 'lucide-react';

export default function Dashboard({ user }: { user: User }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');
  
  // State cho Real Data Dashboard
  const [stats, setStats] = useState({
    weeklyVideos: 0,
    growthRate: 0,
    performance: 'Đang tải...',
    followersEst: '0'
  });

  useEffect(() => {
    fetchTasks();
    fetchRealStats(); // Gọi hàm lấy số liệu thật
    
    const timer = setInterval(checkDeadlines, 60000);
    return () => clearInterval(timer);
  }, []);

  // Hàm lấy số liệu thật từ Server
  const fetchRealStats = async () => {
    try {
      const res = await axios.get('/api/dashboard/summary');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error("Lỗi tải dashboard stats");
    }
  };

  const fetchTasks = async () => {
    const res = await axios.get('/api/tasks');
    if (res.data.success) setTasks(res.data.data);
  };

  const checkDeadlines = () => {
    const now = new Date();
    tasks.forEach(task => {
      if (task.isCompleted) return;
      const deadline = new Date(task.deadline);
      const diffMinutes = (deadline.getTime() - now.getTime()) / 60000;
      if (diffMinutes > 0 && diffMinutes <= 60) {
        console.log(`⚠️ Sắp đến hạn: ${task.title}`);
      }
    });
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    const res = await axios.post('/api/tasks', {
      title: newTaskTitle,
      deadline: newTaskDeadline || new Date(Date.now() + 86400000).toISOString(),
      priority: 'normal'
    });
    if (res.data.success) {
      setTasks([...tasks, res.data.data]);
      setNewTaskTitle('');
      setNewTaskDeadline('');
    }
  };

  const toggleTask = async (id: number) => {
    await axios.put(`/api/tasks/${id}/toggle`);
    setTasks(tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const deleteTask = async (id: number) => {
    if(!confirm('Xóa việc này?')) return;
    await axios.delete(`/api/tasks/${id}`);
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-rose-400 via-orange-400 to-amber-400 p-8 text-white shadow-xl">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">
              Phiên bản 2.1 Pro
            </span>
            <Sparkles size={16} className="text-yellow-200 animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            Welcome Công Chúa - {user.displayName} 👸
          </h1>
          <p className="text-rose-50 max-w-xl">
            Hệ thống đã cập nhật dữ liệu từ file CSV. Bạn có {tasks.filter(t => !t.isCompleted).length} việc cần làm hôm nay.
          </p>
        </div>
        <div className="absolute top-0 right-0 -mt-10 -mr-10 opacity-20">
          <DaisyLogo className="w-64 h-64 text-white" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Stats (DỮ LIỆU THẬT) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <QuickStat 
              title="Video Tuần Này" 
              value={`${stats.weeklyVideos} Video`} 
              subtitle="Dựa trên ngày upload" 
              icon={Video} 
              color="bg-blue-500" 
            />
            <QuickStat 
              title="Tăng trưởng View" 
              value={`${stats.growthRate > 0 ? '+' : ''}${stats.growthRate}%`} 
              subtitle="So với 7 ngày trước" 
              icon={stats.growthRate >= 0 ? TrendingUp : ArrowDown} 
              color={stats.growthRate >= 0 ? "bg-emerald-500" : "bg-rose-500"} 
            />
            <QuickStat 
              title="Hiệu suất Kênh" 
              value={stats.performance} 
              subtitle="Dựa trên Engagement Rate" 
              icon={Sparkles} 
              color="bg-amber-500" 
            />
          </div>
          
          <Card className="min-h-[300px] flex items-center justify-center bg-slate-50 border-dashed">
            <div className="text-center">
              <TrendingUp size={48} className="text-slate-300 mx-auto mb-2"/>
              <p className="text-slate-500 font-medium">Biểu đồ tổng hợp đang được xử lý...</p>
              <p className="text-xs text-slate-400">Hãy upload thêm dữ liệu CSV vào mục Kênh của tôi</p>
            </div>
          </Card>
        </div>

        {/* Todo List Widget */}
        <Card title="Việc Cần Làm Hôm Nay" className="h-fit">
          <form onSubmit={handleAddTask} className="mb-4 flex flex-col gap-2">
            <Input 
              placeholder="Thêm công việc mới..." 
              value={newTaskTitle}
              onChange={(e: any) => setNewTaskTitle(e.target.value)}
            />
            <div className="flex gap-2">
              <input 
                type="datetime-local" 
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={newTaskDeadline}
                onChange={(e) => setNewTaskDeadline(e.target.value)}
              />
              <Button size="sm" type="submit"><Plus size={16}/></Button>
            </div>
          </form>

          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {tasks.length === 0 && <p className="text-slate-400 text-center text-sm py-4">Chưa có công việc nào.</p>}
            
            {tasks.map(task => {
              const isOverdue = !task.isCompleted && new Date(task.deadline) < new Date();
              return (
                <div key={task.id} className={`group flex items-start gap-3 p-3 rounded-lg border transition-all ${task.isCompleted ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-200 hover:border-indigo-300'}`}>
                  <button 
                    onClick={() => toggleTask(task.id)}
                    className={`mt-1 w-5 h-5 rounded border flex items-center justify-center transition-colors ${task.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 hover:border-emerald-500'}`}
                  >
                    {task.isCompleted && <Check size={12} strokeWidth={3} />}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${task.isCompleted ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {isOverdue && <Badge variant="danger" className="text-[10px] px-1 py-0">Quá hạn</Badge>}
                      <span className={`text-xs flex items-center ${isOverdue ? 'text-rose-500 font-bold' : 'text-slate-400'}`}>
                        <Clock size={10} className="mr-1"/> 
                        {new Date(task.deadline).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  </div>

                  <button onClick={() => deleteTask(task.id)} className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

const QuickStat = ({ title, value, subtitle, icon: Icon, color }: any) => (
  <Card className="p-5 border-l-4 border-l-transparent hover:border-l-indigo-400 transition-all cursor-pointer shadow-sm hover:shadow-md">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{title}</p>
        <h4 className="text-2xl font-bold text-slate-800 mt-1">{value}</h4>
        <p className="text-[10px] text-slate-400 mt-1">{subtitle}</p>
      </div>
      <div className={`p-3 rounded-xl text-white shadow-lg shadow-indigo-100/50 ${color}`}>
        <Icon size={20} />
      </div>
    </div>
  </Card>
);