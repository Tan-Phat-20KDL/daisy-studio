import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Calendar, FileText, Search as SearchIcon, Edit3 } from 'lucide-react';
import { Button, Input, Card, Badge } from '../components/UI';
import { RichEditor } from '../components/RichEditor';
import { ContentItem, ContentType } from '../../../shared/types';
import axios from 'axios';

interface ContentPageProps {
  type: ContentType;
  title: string;
  subtitle: string;
}

export default function ContentPage({ type, title, subtitle }: ContentPageProps) {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Editor State
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Fetch Data
  const fetchItems = async () => {
    setLoading(true);
    try {
      // Sửa endpoint thành /api/contents (có s) như đã cấu hình ở server
      const res = await axios.get(`/api/contents/${type}`);
      if (res.data.success) {
        setItems(res.data.data);
      }
    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
    // Reset state khi đổi tab
    setEditingItem(null);
    setIsCreating(false);
  }, [type]);

  // 2. Save Handler (Create or Update)
  const handleSave = async (docTitle: string, docContent: string) => {
    if (!docTitle) return alert('Vui lòng nhập tiêu đề');
    setIsSaving(true);
    
    try {
      if (editingItem && !isCreating) {
        // Update
        const res = await axios.put(`/api/contents/${editingItem.id}`, {
          title: docTitle,
          content: docContent,
          description: docContent.replace(/<[^>]*>?/gm, '').substring(0, 150) + '...' // Tự động tạo mô tả từ HTML
        });
        if (res.data.success) {
          setItems(items.map(i => i.id === editingItem.id ? res.data.data : i));
          setEditingItem(null);
        }
      } else {
        // Create
        const res = await axios.post('/api/contents', {
          type,
          title: docTitle,
          content: docContent,
          description: docContent.replace(/<[^>]*>?/gm, '').substring(0, 150) + '...',
          status: 'draft'
        });
        if (res.data.success) {
          setItems([res.data.data, ...items]);
          setEditingItem(null);
          setIsCreating(false);
        }
      }
    } catch (error) {
      alert('Lỗi lưu dữ liệu.');
    } finally {
      setIsSaving(false);
    }
  };

  // 3. Delete Handler
  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!confirm('Bạn có chắc chắn muốn xóa mục này?')) return;
    try {
      await axios.delete(`/api/contents/${id}`);
      setItems(items.filter(i => i.id !== id));
    } catch (error) {
      alert('Không thể xóa.');
    }
  };

  // 4. Start Create Mode
  const handleStartCreate = () => {
    setEditingItem({ id: 0, title: '', content: '', type, status: 'draft', description: '', createdAt: '', updatedAt: '' });
    setIsCreating(true);
  };

  // Filter Items
  const filteredItems = items.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- RENDER EDITOR MODE ---
  if (editingItem || isCreating) {
    return (
      <RichEditor 
        title={editingItem?.title || ''}
        content={editingItem?.content || ''}
        onBack={() => { setEditingItem(null); setIsCreating(false); }}
        onSave={handleSave}
        isSaving={isSaving}
      />
    );
  }

  // --- RENDER LIST MODE ---
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
          <p className="text-slate-500 mt-1">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <SearchIcon size={18} className="absolute left-3 top-2.5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Tìm kiếm..." 
              className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button onClick={handleStartCreate}>
            <Plus size={18} className="mr-2" /> Soạn thảo mới
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-400">Đang tải dữ liệu...</div>
      ) : filteredItems.length === 0 ? (
        <Card className="text-center py-16 flex flex-col items-center justify-center border-dashed">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <FileText size={32} className="text-slate-300" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">Chưa có nội dung nào</h3>
          <Button variant="outline" className="mt-4" onClick={handleStartCreate}>Tạo ngay</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredItems.map((item) => (
            <div 
              key={item.id} 
              onClick={() => setEditingItem(item)}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group flex gap-4"
            >
              <div className="hidden sm:flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-indigo-50 text-indigo-600 font-bold">
                <FileText size={24} />
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-2">
                    <Badge variant={item.status === 'draft' ? 'warning' : 'success'} className="capitalize">
                      {item.status === 'draft' ? 'Bản nháp' : 'Đã đăng'}
                    </Badge>
                    <button 
                      onClick={(e) => handleDelete(e, item.id)}
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
                      title="Xóa"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <p className="text-slate-600 mt-1 line-clamp-2 text-sm">
                  {item.description || 'Chưa có mô tả...'}
                </p>
                
                <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                  <span className="flex items-center">
                    <Calendar size={12} className="mr-1.5" /> 
                    {new Date(item.updatedAt).toLocaleDateString('vi-VN')} {new Date(item.updatedAt).toLocaleTimeString('vi-VN', {hour:'2-digit', minute:'2-digit'})}
                  </span>
                  <span className="flex items-center gap-1 text-indigo-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    <Edit3 size={12} /> Bấm để chỉnh sửa
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}