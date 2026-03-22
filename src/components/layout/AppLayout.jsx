import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user: currentUser } = useAuth();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <div className="hidden md:block p-4 lg:p-6 h-full">
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          user={currentUser}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-200">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <Menu className="w-5 h-5" />
          </button>
          <img
            src="/logo.png"
            alt="UpConta"
            className="h-7 object-contain"
          />
        </div>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}