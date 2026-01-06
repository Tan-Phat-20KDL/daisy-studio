import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MyChannel from './pages/MyChannel';
import MarketResearch from './pages/MarketResearch'; // Đảm bảo import đúng
import ContentPage from './pages/ContentPage';
import { User } from '../../shared/types';
import { LoadingSpinner } from './components/Icons';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for persistent login
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  // Logic Render Trang
  const renderContent = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard user={user!} />;
      case 'my_channel': return <MyChannel />;
      case 'market_research': return <MarketResearch />; // Gọi trang Nghiên cứu
      
      // Tái sử dụng ContentPage cho các mục Idea/Insight/Note
      case 'idea': return <ContentPage type="idea" title="Ngân Hàng Ý Tưởng" subtitle="Soạn thảo & Lưu trữ ý tưởng giống Word" />;
      case 'insight': return <ContentPage type="insight" title="Báo Cáo Insight" subtitle="Phân tích chuyên sâu dữ liệu" />;
      case 'note': return <ContentPage type="note" title="Ghi Chú & Hướng Dẫn" subtitle="Hướng dẫn sử dụng hệ thống" />;
      
      default: return <Dashboard user={user!} />;
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><LoadingSpinner /></div>;

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout 
      activeType={activePage} 
      onNavigate={setActivePage} 
      user={user} 
      onLogout={handleLogout}
    >
      {renderContent()}
    </Layout>
  );
}