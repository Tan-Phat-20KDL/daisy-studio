import React, { useState, useEffect } from 'react';
import { 
  Home, Lightbulb, BarChart2, Search, BookOpen, Radio, 
  Menu, X, Bell, LogOut, ChevronRight, PanelLeftClose 
} from 'lucide-react';
import { Button } from './UI'; // Import Button để sửa lỗi "Cannot find name Button"
import { User } from '../../../shared/types'; // Import User type

// Định nghĩa Menu Items
const MENU_ITEMS = [
  { id: 'dashboard', label: 'Tổng quan', icon: Home },
  { id: 'idea', label: 'Ý tưởng', icon: Lightbulb },
  { id: 'insight', label: 'Insights', icon: BarChart2 },
  { id: 'market_research', label: 'Nghiên cứu thị trường', icon: Search },
  { id: 'my_channel', label: 'Kênh của tôi', icon: Radio },
  { id: 'note', label: 'Ghi chú', icon: BookOpen },
];

// Định nghĩa Props đầy đủ để sửa lỗi "Cannot find name user/onLogout"
interface LayoutProps {
  children: React.ReactNode;
  activeType: string;
  onNavigate: (type: string) => void;
  user: User;      // Prop user bắt buộc
  onLogout: () => void; // Prop onLogout bắt buộc
}

export const Layout = ({ children, activeType, onNavigate, user, onLogout }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Xử lý Responsive
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsMobile(true);
        setSidebarOpen(false);
      } else {
        setIsMobile(false);
        setSidebarOpen(true);
      }
    };
    handleResize(); // Init
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex overflow-hidden font-sans text-slate-900">
      {/* --- SIDEBAR --- */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:relative lg:translate-x-0
          ${!sidebarOpen && !isMobile ? 'lg:hidden' : ''} 
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo Area */}
          <div className="h-16 flex items-center px-6 border-b border-slate-50">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white mr-3">
              <span className="font-bold text-lg">D</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">Daisy Studio</span>
            {isMobile && (
              <button onClick={() => setSidebarOpen(false)} className="ml-auto text-slate-400">
                <X size={20} />
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
            {MENU_ITEMS.map((item) => {
              const isActive = activeType === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    if (isMobile) setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
                    ${isActive 
                      ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <item.icon size={18} className={isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight size={16} className="text-indigo-400" />}
                </button>
              );
            })}
          </nav>

          {/* Footer User Profile (Sửa lỗi user & onLogout) */}
          <div className="p-4 border-t border-slate-100">
            <div className="flex items-center gap-3 mb-4 p-2 rounded-lg bg-indigo-50/50 border border-indigo-100">
              <img 
                src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}`} 
                alt="Avatar" 
                className="w-9 h-9 rounded-full bg-white shadow-sm object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{user?.displayName || 'Unknown'}</p>
                <p className="text-[10px] text-slate-500 uppercase font-semibold">{user?.role || 'Viewer'}</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="w-full justify-start text-rose-600 hover:bg-rose-50 hover:text-rose-700 border-rose-100" 
              size="sm"
              onClick={onLogout}
            >
              <LogOut size={16} className="mr-2" /> Đăng xuất
            </Button>
          </div>
        </div>
      </aside>

      {/* --- MOBILE OVERLAY --- */}
      {sidebarOpen && isMobile && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* --- MAIN CONTENT --- */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between z-30 sticky top-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {sidebarOpen ? <PanelLeftClose size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="text-lg font-semibold text-slate-800 hidden sm:block">
              {MENU_ITEMS.find(i => i.id === activeType)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
                <Bell size={20} />
              </button>
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full"></span>
            </div>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 scroll-smooth">
          <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};