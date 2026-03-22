import { Link, useLocation, Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { LayoutGrid, BookOpen, Calendar, Megaphone, Wrench, ArrowLeft, Video } from 'lucide-react';

const TABS = [
  { label: 'Módulos', icon: LayoutGrid, path: '/admin' },
  { label: 'Recursos', icon: BookOpen, path: '/admin/resources' },
  { label: 'Videos', icon: Video, path: '/admin/videos' },
  { label: 'Capacitaciones', icon: Calendar, path: '/admin/training' },
  { label: 'Novedades', icon: Megaphone, path: '/admin/announcements' },
  { label: 'Herramientas', icon: Wrench, path: '/admin/tools' },
];

export default function AdminLayout() {
  const location = useLocation();

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver al portal
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Panel de Administración</h1>
          <p className="text-sm text-muted-foreground">Gestiona todos los contenidos del portal de distribuidores</p>
        </div>
      </div>

      <div className="h-px bg-border/40 w-full mb-6" />

      {/* Tabs */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl mb-6 overflow-x-auto">
        {TABS.map(tab => {
          const active = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                active ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </Link>
          );
        })}
      </div>

      <Outlet />
    </div>
  );
}