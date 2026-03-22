import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Calendar, Clock, ExternalLink, Video, Users, Play, Copy, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { toast } from 'sonner';
import { format, isAfter, isBefore } from 'date-fns';
import { es } from 'date-fns/locale';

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

  const now = new Date();
  const upcoming = events.filter(e => isAfter(new Date(e.date), now));
  const past = events.filter(e => isBefore(new Date(e.date), now));
  const display = tab === 'upcoming' ? upcoming : past;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Calendario de Capacitaciones"
        subtitle="Próximas sesiones de formación, webinars y demos"
      />

      {/* Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-50 border border-slate-200 rounded-full mb-6">
        {[
          { key: 'upcoming', label: `Próximas (${upcoming.length})` },
          { key: 'past', label: `Grabaciones (${past.length})` },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all ${
              tab === t.key 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 rounded-2xl bg-muted animate-pulse" />)}
        </div>
      ) : display.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={tab === 'upcoming' ? 'Sin eventos próximos' : 'Sin grabaciones'}
          description={tab === 'upcoming' ? 'No hay capacitaciones programadas próximamente.' : 'No hay grabaciones disponibles aún.'}
        />
      ) : (
        <div className="space-y-4">
          {display.map(e => (
            <div key={e.id} className="bg-white border border-slate-100 shadow-[0_1px_8px_-4px_rgba(0,0,0,0.05)] rounded-[20px] p-5 lg:p-6 hover:border-slate-200 hover:shadow-md transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 lg:gap-6">
                {/* Date block */}
                <div className="flex-shrink-0 w-[48px] h-[48px] rounded-2xl bg-[#FFF4EB] flex flex-col items-center justify-center text-[#FF5A00] border border-[#FF5A00] border-opacity-10">
                  <span className="text-[18px] font-bold leading-none tracking-tight">{format(new Date(e.date), 'd')}</span>
                  <span className="text-[9px] font-bold uppercase mt-1 tracking-widest">{format(new Date(e.date), 'MMM', { locale: es })}</span>
                </div>

                <div className="flex-1 min-w-0 py-1">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <h3 className="font-semibold text-[15px] text-slate-900 leading-tight tracking-tight">{e.title}</h3>
                    {e.type && (
                      <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full leading-none whitespace-nowrap ${TYPE_COLORS[e.type] || TYPE_COLORS.other}`}>
                        {TYPE_LABELS[e.type] || e.type}
                      </span>
                    )}
                    {e.is_recurring && (
                      <span className="inline-block text-[10px] font-medium px-2 py-0.5 bg-white text-slate-600 border border-slate-200 rounded-full leading-none whitespace-nowrap">
                        Recurrente
                      </span>
                    )}
                  </div>
                  
                  {e.description && <p className="text-[12px] text-slate-500 mt-1 mb-2 leading-relaxed max-w-3xl">{e.description}</p>}
                  
                  <div className="flex items-center gap-4 text-[11px] font-medium text-slate-400 flex-wrap">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {format(new Date(e.date), 'HH:mm')} hs
                      {e.duration_minutes && <span className="text-slate-300 mx-0.5">•</span>}
                      {e.duration_minutes && `${e.duration_minutes} min`}
                    </span>
                    {e.product && (
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" strokeWidth={1.5} /> 
                        {e.product}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 flex-shrink-0 mt-4 sm:mt-0 items-center">
                  {tab === 'upcoming' && e.meet_url && (
                    <>
                      <a href={e.meet_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="gap-2 text-[12px] h-[36px] px-5 rounded-xl font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-sm">
                          <Video className="w-[14px] h-[14px]" strokeWidth={1.5} /> Unirse
                        </Button>
                      </a>
                      <button
                        onClick={(ev) => handleCopy(ev, e.meet_url, e.id)}
                        title="Copiar enlace de reunión"
                        className="w-[36px] h-[36px] flex items-center justify-center rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors border border-slate-100"
                      >
                        {copiedId === e.id ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </>
                  )}
                  {tab === 'past' && e.recording_url && (
                    <>
                      <a href={e.recording_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline" className="gap-1.5 text-[12px] h-[36px] px-4 rounded-xl shadow-none border-slate-200 text-slate-700 hover:bg-slate-50 font-medium">
                          <Play className="w-[14px] h-[14px]" strokeWidth={1.5} /> Ver grabación
                        </Button>
                      </a>
                      <button
                        onClick={(ev) => handleCopy(ev, e.recording_url, e.id)}
                        title="Copiar enlace de grabación"
                        className="w-[36px] h-[36px] flex items-center justify-center rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors border border-slate-100"
                      >
                        {copiedId === e.id ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}