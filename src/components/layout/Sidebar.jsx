import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, BookOpen, Video, Calendar, Wrench,
  Megaphone, Settings, LogOut, ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { label: 'Materiales', icon: BookOpen, path: '/resources' },
  { label: 'Videos & Demos', icon: Video, path: '/videos' },
  { label: 'Capacitaciones', icon: Calendar, path: '/training' },
  { label: 'Herramientas', icon: Wrench, path: '/tools' },
  { label: 'Novedades', icon: Megaphone, path: '/announcements' },
];

const ADMIN_ITEMS = [
  { label: 'Administración', icon: Settings, path: '/admin' },
];

export default function Sidebar({ collapsed, setCollapsed, user, mobileOpen, setMobileOpen }) {
  const location = useLocation();
  const isAdmin = user?.role === 'admin';

  const NavItem = ({ item }) => {
    const active = location.pathname === item.path;
    return (
      <Link
        to={item.path}
        onClick={() => setMobileOpen(false)}
        className={cn(
          'flex items-center gap-3.5 px-4 py-3 mx-4 rounded-xl text-[14px] font-medium transition-all duration-200 group',
          active
            ? 'bg-[#FF5A00] text-white shadow-sm'
            : 'text-slate-500 hover:text-slate-900'
        )}
      >
        <item.icon className={cn('w-5 h-5 flex-shrink-0', active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600')} strokeWidth={active ? 2 : 1.5} />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-6 py-6 border-b border-slate-200/60 mb-2">
        {!collapsed && (
          <img
            src="/logo.png"
            alt="UpConta"
            className="h-8 object-contain"
          />
        )}
        <button
          onClick={() => { setCollapsed(!collapsed); setMobileOpen(false); }}
          className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400 transition-colors hidden md:flex"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
        <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 md:hidden">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto scrollbar-hide">
        {NAV_ITEMS.map(item => <NavItem key={item.path} item={item} />)}
        {isAdmin && (
          <>
            <div className="pt-8 pb-3">
              {!collapsed && <p className="px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Admin</p>}
            </div>
            {ADMIN_ITEMS.map(item => <NavItem key={item.path} item={item} />)}
          </>
        )}
      </nav>

      {/* User */}
      <div className="px-6 py-6 mt-auto border-t border-slate-200/60">
        {!collapsed && (
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-orange-50 text-[#FF5A00] flex items-center justify-center font-bold text-[15px] flex-shrink-0">
              {user?.full_name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-[14px] font-semibold text-slate-900 truncate">{user?.full_name}</p>
              <p className="text-[12px] text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={() => base44.auth.logout()}
          className={cn(
            'flex items-center gap-2.5 w-full py-2 rounded-xl text-[14px] font-medium text-slate-500 hover:text-slate-800 transition-all',
            collapsed && 'justify-center'
          )}
        >
          <LogOut className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.5} />
          {!collapsed && <span>Cerrar sesión</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className={cn(
        'hidden md:flex flex-col bg-white rounded-3xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-slate-200/60 transition-all duration-300 flex-shrink-0 relative z-40 h-full overflow-hidden',
        collapsed ? 'w-20' : 'w-[260px]'
      )}>
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 bg-card h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}