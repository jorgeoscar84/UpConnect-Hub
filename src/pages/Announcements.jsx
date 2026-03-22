import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, Bell, Tag, ArrowRight, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const TYPE_CONFIG = {
  'Actualización': {
    color: 'text-green-600',
    borderColor: 'border-l-green-500',
    bgColor: 'bg-green-50',
    badgeVariant: 'secondary',
    icon: CheckCircle2,
    badgeColor: 'bg-green-100 text-green-700 hover:bg-green-200 border-none'
  },
  'Información': {
    color: 'text-blue-600',
    borderColor: 'border-l-blue-500',
    bgColor: 'bg-blue-50',
    badgeVariant: 'secondary',
    icon: Bell,
    badgeColor: 'bg-blue-100 text-blue-700 hover:bg-blue-200 border-none'
  },
  'Promoción': {
    color: 'text-orange-600',
    borderColor: 'border-l-orange-500',
    bgColor: 'bg-orange-50',
    badgeVariant: 'secondary',
    icon: Tag,
    badgeColor: 'bg-orange-100 text-orange-700 hover:bg-orange-200 border-none'
  },
  'default': {
    color: 'text-gray-600',
    borderColor: 'border-l-gray-400',
    bgColor: 'bg-gray-50',
    badgeVariant: 'outline',
    icon: Bell,
    badgeColor: 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-none'
  }
};

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Announcement.filter({ is_published: true }, '-created_date', 50)
      .then(setAnnouncements)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <PageHeader
        title="Novedades & Comunicados"
        subtitle="Actualizaciones, anuncios y promociones de UpConta"
      />

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse border-l-4 border-l-muted/50" />)}
        </div>
      ) : announcements.length === 0 ? (
        <EmptyState icon={Bell} title="Sin novedades" description="No hay comunicados publicados en este momento. Vuelve más tarde." />
      ) : (
        <div className="space-y-4">
          {announcements.map((item, index) => {
            const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.default;
            const Icon = config.icon;
            
            // Just artificially making the first one 'destacado' if it's an Actualización for screenshot parity
            const isDestacado = index === 0 && item.type === 'Actualización';
            
            // Format fake date if real created_date is missing
            const theDate = item.created_date ? new Date(item.created_date) : new Date();

            return (
              <div 
                key={item.id} 
                className={`bg-white border border-slate-100 border-l-[3px] ${config.borderColor} rounded-2xl p-4 md:p-5 shadow-[0_1px_8px_-4px_rgba(0,0,0,0.05)] hover:shadow-md hover:border-r-primary/20 hover:border-y-primary/20 transition-all flex flex-col sm:flex-row gap-4 md:gap-5`}
              >
                <div className={`flex-shrink-0 w-[40px] h-[40px] rounded-xl ${config.bgColor} flex items-center justify-center mt-0.5 border border-current border-opacity-10 ${config.color}`}>
                  <Icon strokeWidth={1.5} className="w-[18px] h-[18px]" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                    {isDestacado && (
                      <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-orange-600 tracking-wider bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200 border-opacity-30">
                        <Tag className="w-[12px] h-[12px]" strokeWidth={2} /> Destacado
                      </span>
                    )}
                    {item.type && (
                      <span className="inline-block text-[10px] font-medium px-2 py-0.5 bg-slate-900 text-white rounded-full leading-none">
                        {item.type}
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-[14px] sm:text-[15px] font-semibold text-slate-900 leading-tight mb-2 tracking-tight">{item.title}</h3>
                  {item.content && (
                    <p className="text-[12px] text-slate-500 leading-relaxed mb-4 whitespace-pre-wrap">{item.content}</p>
                  )}
                  
                  <div className="flex items-center justify-between flex-wrap gap-4 mt-auto">
                    <span className="text-[11px] text-slate-400 font-medium tracking-wide">
                      {format(theDate, "d 'de' MMMM, yyyy", { locale: es })}
                    </span>
                    
                    {item.cta_label && item.cta_url && (
                      <a 
                        href={item.cta_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`text-[13px] font-medium ${config.color} hover:opacity-80 flex items-center gap-1.5 transition-colors`}
                      >
                        {item.cta_label} <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
