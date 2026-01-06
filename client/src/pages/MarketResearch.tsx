import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Table, Badge, Button, Input } from '../components/UI';
import { Search, TrendingUp, Plus, X, Link as LinkIcon, Users, Trash2 } from 'lucide-react';
import { Competitor } from '../../../shared/types';

export default function MarketResearch() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); // Đổi tên từ isScanning sang isSubmitting cho đúng ngữ cảnh

  // Form State
  const [newCompetitorName, setNewCompetitorName] = useState('');
  const [newCompetitorUrl, setNewCompetitorUrl] = useState('');
  // THÊM: 2 trường mới cho việc nhập thủ công
  const [newContentDirection, setNewContentDirection] = useState('');
  const [newNotableIdeas, setNewNotableIdeas] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resComp = await axios.get('/api/research/competitors');
      setCompetitors(resComp.data.data || []);
      const resTrends = await axios.get('/api/research/trends');
      setTrends(resTrends.data.data || []);
    } catch (error) {
      console.error("Lỗi tải data:", error);
    }
  };

  // Đổi tên hàm từ handleScan -> handleAdd để đúng với logic nhập tay
  const handleAddCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompetitorName || !newCompetitorUrl) return alert("Vui lòng nhập Tên và Link");

    setIsSubmitting(true);
    try {
      // Gọi API POST (Backend đã sửa để nhận data thủ công)
      const res = await axios.post('/api/research/competitors', {
        name: newCompetitorName,
        channelUrl: newCompetitorUrl,
        contentDirection: newContentDirection,
        notableIdeas: newNotableIdeas
      });
      
      if (res.data.success) {
        // Thêm vào danh sách hiện tại (tránh phải fetch lại)
        setCompetitors([res.data.data, ...competitors]);
        
        // Reset Form
        setIsModalOpen(false);
        setNewCompetitorName('');
        setNewCompetitorUrl('');
        setNewContentDirection('');
        setNewNotableIdeas('');
        alert('Đã thêm đối thủ thành công!');
      }
    } catch (error) {
      alert('Lỗi khi thêm đối thủ. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // THÊM: Hàm xóa đối thủ
  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa đối thủ này?')) return;
    try {
      await axios.delete(`/api/research/competitors/${id}`);
      setCompetitors(competitors.filter(c => c.id !== id));
    } catch (error) {
      alert('Không thể xóa. Vui lòng thử lại sau.');
    }
  };

  // CẬP NHẬT HEADER: Thay đổi các cột để hiển thị thông tin hữu ích hơn
  const headers = ['Kênh Đối Thủ', 'Hướng Nội Dung', 'Idea Đáng Chú Ý', 'Followers', ''];

  const renderRow = (item: Competitor) => (
    <>
      <td className="px-6 py-4">
        <div className="flex flex-col">
          <span className="font-medium text-slate-800">{item.name}</span>
          <a href={item.channelUrl} target="_blank" rel="noreferrer" className="text-xs text-indigo-500 hover:underline flex items-center mt-1">
            <LinkIcon size={10} className="mr-1"/> Mở Kênh
          </a>
        </div>
      </td>
      
      {/* Cột Hướng Nội Dung (Mới) */}
      <td className="px-6 py-4 text-sm text-slate-600 max-w-xs whitespace-normal">
        {item.contentDirection || <span className="text-slate-400 italic">Chưa nhập</span>}
      </td>

      {/* Cột Idea Đáng Chú Ý (Mới) */}
      <td className="px-6 py-4 text-sm text-slate-600 max-w-xs whitespace-normal">
         {item.notableIdeas || <span className="text-slate-400 italic">---</span>}
      </td>

      {/* Cột Followers (Giữ lại nhưng thêm fallback ?? 0 để tránh lỗi) */}
      <td className="px-6 py-4 text-slate-600">
        <div className="flex items-center gap-1 font-bold">
          <Users size={14} className="text-slate-400"/> 
          {(item.followers ?? 0).toLocaleString()}
        </div>
      </td>

      {/* Nút Xóa */}
      <td className="px-6 py-4 text-right">
        <Button 
            size="sm" 
            variant="ghost" 
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
            onClick={() => handleDelete(item.id)}
        >
            <Trash2 size={16} />
        </Button>
      </td>
    </>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Nghiên Cứu Thị Trường</h2>
          <p className="text-slate-500 mt-1">Quản lý danh sách đối thủ và phân tích content thủ công.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus size={18} className="mr-2"/> Thêm đối thủ
        </Button>
      </div>

      {/* Phần Trends giữ nguyên */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {trends.map((t, idx) => (
          <div key={idx} className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-5 rounded-xl shadow-md">
            <div className="flex justify-between items-start">
              <TrendingUp size={20} className="opacity-80"/>
              <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold">{t.growth}</span>
            </div>
            <h3 className="font-bold text-lg mt-3">{t.tag}</h3>
            <p className="text-indigo-100 text-sm mt-1">{t.volume}</p>
          </div>
        ))}
      </div>

      <Card title={`Danh sách theo dõi (${competitors.length})`}>
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-2.5 text-slate-400"/>
            <input 
              placeholder="Tìm kiếm..." 
              className="pl-9 pr-4 py-2 w-full border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            />
          </div>
        </div>
        <Table headers={headers} data={competitors} renderRow={renderRow} />
      </Card>

      {/* MODAL THÊM MỚI (Đã cập nhật form) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-lg text-slate-800">Thêm Thông Tin Đối Thủ</h3>
              <button onClick={() => !isSubmitting && setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddCompetitor} className="p-6 space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Tên kênh <span className="text-rose-500">*</span></label>
                    <Input 
                    placeholder="Ví dụ: Review Nội Thất" 
                    value={newCompetitorName}
                    onChange={(e: any) => setNewCompetitorName(e.target.value)}
                    disabled={isSubmitting}
                    required
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Link Kênh <span className="text-rose-500">*</span></label>
                    <Input 
                    placeholder="https://tiktok.com/@..." 
                    value={newCompetitorUrl}
                    onChange={(e: any) => setNewCompetitorUrl(e.target.value)}
                    required
                    disabled={isSubmitting}
                    />
                </div>
              </div>

              {/* TRƯỜNG MỚI: Hướng nội dung */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Hướng nội dung chính</label>
                <textarea 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  rows={2}
                  placeholder="Ví dụ: Drama công sở, Review chân thật..."
                  value={newContentDirection}
                  onChange={(e) => setNewContentDirection(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              {/* TRƯỜNG MỚI: Idea đáng chú ý */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Idea/Concept đáng học hỏi</label>
                <textarea 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  rows={2}
                  placeholder="Ví dụ: Series biến hình, Cách quay cận cảnh..."
                  value={newNotableIdeas}
                  onChange={(e) => setNewNotableIdeas(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>Hủy</Button>
                <Button type="submit" isLoading={isSubmitting} className="min-w-[120px]">
                  {isSubmitting ? 'Đang lưu...' : 'Lưu thông tin'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}