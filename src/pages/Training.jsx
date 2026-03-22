import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Calendar as CalendarIcon, Clock, ExternalLink, Video, Users, Play, Copy, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { toast } from 'sonner';
import { format, isAfter, isBefore, isSameDay, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarUI } from '@/components/ui/calendar';

const CATEGORIES = [
  { value: 'all', label: 'Todos', color: '#64748b' },
  { value: 'presentation', label: 'Presentación', color: '#f97316' },
  { value: 'technical', label: 'Técnico', color: '#a855f7' },
  { value: 'demo', label: 'Demo Software', color: '#3b82f6' },
  { value: 'onboarding', label: 'Onboarding', color: '#10b981' },
  { value: 'leadership', label: 'Liderazgo', color: '#ef4444' },
];

const LEVELS = [
  { value: 'all', label: 'Todos los niveles' },
  { value: 'aspirante', label: 'Aspirante' },
  { value: 'bronce', label: 'Bronce' },
  { value: 'plata', label: 'Plata' },
  { value: 'oro', label: 'Oro' },
  { value: 'platino', label: 'Platino' },
  { value: 'diamante', label: 'Diamante' },
];

const TYPE_LABELS = { webinar: 'Webinar', workshop: 'Workshop', demo: 'Demo', onboarding: 'Onboarding', other: 'Otro' };
const TYPE_COLORS = {
  webinar: 'bg-blue-50 text-blue-600 border border-blue-200 border-opacity-50',
  workshop: 'bg-green-50 text-green-600 border border-green-200 border-opacity-50',
  demo: 'bg-orange-50 text-orange-600 border border-orange-200 border-opacity-50',
  onboarding: 'bg-purple-50 text-purple-600 border border-purple-200 border-opacity-50',
  other: 'bg-slate-50 text-slate-600 border border-slate-200 border-opacity-50',
};

export default function Training() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [copiedId, setCopiedId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [category, setCategory] = useState('all');
  const [level, setLevel] = useState('all');

  const handleCopy = (e, url, id) => {
    e.stopPropagation();
    e.preventDefault();
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success('Enlace copiado al portapapeles');
    setTimeout(() => setCopiedId(null), 2000);
  };

  useEffect(() => {
    base44.entities.TrainingEvent.list('date', 100)
      .then(setEvents)
      .finally(() => setLoading(false));
  }, []);

  const now = startOfDay(new Date());
  
  // Filter by category and level first
  const filtered = events.filter(e => {
    const matchCat = category === 'all' || e.category === category;
    const matchLevel = level === 'all' || e.target_level === level || e.target_level === 'all';
    return matchCat && matchLevel;
  });

  const upcoming = filtered.filter(e => isAfter(new Date(e.date), now) || isSameDay(new Date(e.date), now));
  const past = filtered.filter(e => isBefore(new Date(e.date), now) && !isSameDay(new Date(e.date), now));
  
  const displayRaw = tab === 'upcoming' ? upcoming : past;

  // If a date is selected in the upcoming tab, further filter by that date
  const display = (tab === 'upcoming' && selectedDate)
    ? displayRaw.filter(e => isSameDay(new Date(e.date), selectedDate))
    : displayRaw;

  // Days with events for the calendar dots
  const eventDays = events.map(e => new Date(e.date));

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Calendario de Capacitaciones"
        subtitle="Próximas sesiones de formación, webinars y demos"
        action={null}
      />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left column: Filters & Calendar */}
        <div className="lg:w-80 flex-shrink-0 space-y-6">
          <div className="bg-white/50 backdrop-blur-sm border border-slate-200/60 rounded-3xl p-5 sticky top-24 shadow-sm">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-4 px-1">Navegación</h4>
            <CalendarUI
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              locale={es}
              className="rounded-xl border-none shadow-none p-0 scale-95 origin-top-left"
              classNames={{}}
              modifiers={{ hasEvent: eventDays }}
              modifiersStyles={{ hasEvent: { fontWeight: 'bold', color: '#f97316' } }}
            />
            
            <div className="mt-8 space-y-6">
              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 block px-1">Categorías</Label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map(c => (
                    <button
                      key={c.value}
                      onClick={() => setCategory(c.value)}
                      className={`px-3 py-1.2 rounded-full text-[11px] font-medium transition-all border ${
                        category === c.value 
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm' 
                          : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 block px-1">Tu Nivel de Madurez</Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger className="h-9 text-xs rounded-xl bg-white/80 border-slate-200">
                    <SelectValue placeholder="Selecciona tu nivel" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {LEVELS.map(l => (
                      <SelectItem key={l.value} value={l.value} className="text-xs">{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Agenda View */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100/50 backdrop-blur-sm border border-slate-200/60 rounded-full">
              {[
                { key: 'upcoming', label: `Próximas (${upcoming.length})` },
                { key: 'past', label: `Grabaciones (${past.length})` },
              ].map(t => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`px-5 py-2 rounded-full text-[12px] font-semibold transition-all ${
                    tab === t.key 
                      ? 'bg-white text-slate-900 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            
            {tab === 'upcoming' && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setSelectedDate(undefined)}
                className="text-[11px] text-primary hover:text-primary/80 h-8 font-medium"
              >
                Ver todas las próximas
              </Button>
            )}
          </div>

          <div className="space-y-4">
            {tab === 'upcoming' && selectedDate && (
              <h3 className="text-sm font-semibold text-slate-400 px-1 mb-2">
                Agenda para el {format(selectedDate, "d 'de' MMMM", { locale: es })}
              </h3>
            )}

            {loading ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => <div key={i} className="h-28 rounded-3xl bg-slate-50 animate-pulse border border-slate-100" />)}
              </div>
            ) : display.length === 0 ? (
              <div className="bg-white/40 border-dashed border-slate-200 rounded-3xl py-16">
                <EmptyState
                  icon={CalendarIcon}
                  title={tab === 'upcoming' ? 'Día libre' : 'Sin grabaciones'}
                  description={tab === 'upcoming' ? 'No hay eventos programados para esta fecha o categoría.' : 'No hay grabaciones disponibles.'}
                  action={null}
                />
              </div>
            ) : (
              <div className="space-y-3">
                {display.map(e => (
                  <div key={e.id} className="group bg-white border border-slate-100 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] rounded-3xl p-5 lg:p-6 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                      <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-slate-50 flex flex-col items-center justify-center border border-slate-100 group-hover:bg-primary/5 group-hover:border-primary/10 transition-colors">
                        <span className="text-xl font-bold leading-none tracking-tight text-slate-900 group-hover:text-primary transition-colors">{format(new Date(e.date), 'd')}</span>
                        <span className="text-[9px] font-bold uppercase mt-1 tracking-widest text-slate-400">{format(new Date(e.date), 'MMM', { locale: es })}</span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <div 
                            className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                            style={{ backgroundColor: e.color_tag || '#64748b' }}
                          />
                          <Badge variant="secondary" className="text-[9px] px-2 py-0 h-4 font-bold bg-slate-100/80 text-slate-600 border-none uppercase tracking-wider">
                            {CATEGORIES.find(c => c.value === e.category)?.label || e.category}
                          </Badge>
                          <Badge variant="outline" className="text-[9px] px-2 py-0 h-4 font-bold border-primary/20 text-primary uppercase tracking-wider">
                            {LEVELS.find(l => l.value === e.target_level)?.label || e.target_level}
                          </Badge>
                        </div>
                        
                        <h3 className="font-bold text-lg text-slate-900 leading-tight tracking-tight mb-2 group-hover:text-primary transition-colors">{e.title}</h3>
                        
                        <div className="flex items-center gap-5 text-[12px] font-semibold text-slate-400 flex-wrap">
                          <span className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-slate-300" strokeWidth={2} />
                            {format(new Date(e.date), 'HH:mm')} hs
                            {e.duration_minutes && <span className="opacity-30 mx-0.5">•</span>}
                            {e.duration_minutes && `${e.duration_minutes} min`}
                          </span>
                          {e.product && (
                            <span className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-slate-300" strokeWidth={2} /> 
                              {e.product}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 flex-shrink-0 mt-2 sm:mt-0 items-center">
                        {tab === 'upcoming' && e.meet_url && (
                          <>
                            <a href={e.meet_url} target="_blank" rel="noopener noreferrer">
                              <Button size="sm" className="gap-2.5 text-[12px] h-10 px-6 rounded-2xl font-bold bg-slate-900 text-white hover:bg-primary shadow-md hover:shadow-primary/20 transition-all">
                                <Video className="w-4 h-4" /> Unirse
                              </Button>
                            </a>
                            <button
                              onClick={(ev) => handleCopy(ev, e.meet_url, e.id)}
                              title="Copiar enlace"
                              className="w-10 h-10 flex items-center justify-center rounded-2xl bg-slate-50 text-slate-500 hover:bg-slate-100 transition-all border border-slate-100"
                            >
                              {copiedId === e.id ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                            </button>
                          </>
                        )}
                        {tab === 'past' && e.recording_url && (
                          <a href={e.recording_url} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline" className="gap-2 text-[12px] h-10 px-6 rounded-2xl border-slate-200 text-slate-700 hover:bg-slate-50 font-bold">
                              <Play className="w-4 h-4" fill="currentColor" /> Ver grabación
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}