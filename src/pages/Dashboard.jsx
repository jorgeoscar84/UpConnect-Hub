import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import {
  BookOpen, Video, Calendar, Wrench, Megaphone,
  ArrowRight, Bell, Clock, ExternalLink
} from 'lucide-react';
import { format, isAfter } from 'date-fns';
import { es } from 'date-fns/locale';

const MODULE_CONFIG = {
  brochures: { icon: BookOpen, color: 'bg-orange-50 text-orange-600', label: 'Materiales', path: '/resources' },
  videos: { icon: Video, color: 'bg-blue-50 text-blue-600', label: 'Videos & Demos', path: '/videos' },
  calendar: { icon: Calendar, color: 'bg-green-50 text-green-600', label: 'Capacitaciones', path: '/training' },
  tools: { icon: Wrench, color: 'bg-purple-50 text-purple-600', label: 'Herramientas', path: '/tools' },
  announcements: { icon: Megaphone, color: 'bg-pink-50 text-pink-600', label: 'Novedades', path: '/announcements' },
};

export default function Dashboard() {
  const { user: currentUser } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.Announcement.filter({ is_published: true }, '-created_date', 3),
      base44.entities.TrainingEvent.list('-date', 5),
      base44.entities.Module.filter({ is_visible: true }, 'order', 20),
    ]).then(([ann, evs, mods]) => {
      setAnnouncements(ann);
      setEvents(evs.filter(e => isAfter(new Date(e.date), new Date())));
      setModules(mods);
    }).finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Welcome */}
      <div className="mb-8">
        <div className="bg-secondary rounded-2xl p-6 md:p-8 text-primary-foreground relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute right-16 bottom-0 w-32 h-32 bg-primary/30 rounded-full translate-y-1/2" />
          <div className="relative">
            <p className="text-white/70 text-sm font-medium mb-1">{greeting},</p>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              {currentUser?.full_name?.split(' ')[0] || 'Distribuidor'} 👋
            </h1>
            <p className="text-white/60 text-sm max-w-md">
              Bienvenido al Portal de Distribuidores de UpConta. Aquí encontrarás todos los recursos y herramientas para tu gestión.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Modules */}
        <div className="lg:col-span-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Accesos Rápidos</h2>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-28 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {/* Default modules always visible */}
              {Object.entries(MODULE_CONFIG).map(([key, cfg]) => {
                const mod = modules.find(m => m.type === key);
                if (mod && !mod.is_visible) return null;
                return (
                  <Link
                    key={key}
                    to={mod?.type === 'link' && mod?.url ? mod.url : cfg.path}
                    className="group bg-card border border-border rounded-2xl p-4 md:p-5 hover:shadow-md hover:border-primary/30 transition-all duration-200 flex flex-col gap-3"
                  >
                    <div className={`w-[40px] h-[40px] rounded-xl flex items-center justify-center ${cfg.color}`}>
                      <cfg.icon className="w-[18px] h-[18px]" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">{cfg.label}</p>
                      {mod?.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{mod.description}</p>}
                    </div>
                  </Link>
                );
              })}
              {/* Custom link modules */}
              {modules.filter(m => m.type === 'link' && m.is_visible).map(m => (
                <a
                  key={m.id}
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-card border border-border rounded-2xl p-4 md:p-5 hover:shadow-md hover:border-primary/30 transition-all duration-200 flex flex-col gap-3"
                >
                  <div className="w-[40px] h-[40px] rounded-xl flex items-center justify-center bg-orange-50 text-orange-600">
                    <ExternalLink className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">{m.title}</p>
                    {m.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{m.description}</p>}
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Announcements */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Novedades</h2>
              <Link to="/announcements" className="text-xs text-primary hover:underline flex items-center gap-1">
                Ver todas <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {loading ? (
                [...Array(2)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />)
              ) : announcements.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Sin novedades recientes</p>
              ) : (
                announcements.map(a => (
                  <div key={a.id} className="bg-card border border-border rounded-xl p-3 md:p-4">
                    <div className="flex items-start gap-2">
                      <Bell className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{a.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{a.body}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upcoming events */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Próximas Capacitaciones</h2>
              <Link to="/training" className="text-xs text-primary hover:underline flex items-center gap-1">
                Ver todas <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {loading ? (
                [...Array(2)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />)
              ) : events.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Sin eventos próximos</p>
              ) : (
                events.slice(0, 3).map(e => (
                  <div key={e.id} className="bg-card border border-border rounded-xl p-3 md:p-4">
                    <div className="flex items-start gap-2">
                      <Clock className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{e.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {format(new Date(e.date), "d MMM yyyy, HH:mm", { locale: es })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}