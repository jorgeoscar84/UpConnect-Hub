import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Wrench, ExternalLink, ShieldCheck, FileText, BarChart2, Zap } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';

const CATEGORY_COLORS = {
  'Ventas': 'bg-green-50 text-green-600',
  'Técnico': 'bg-blue-50 text-blue-600',
  'Marketing': 'bg-orange-50 text-orange-600',
  'General': 'bg-slate-50 text-slate-600',
  'Administración': 'bg-purple-50 text-purple-600',
  'other': 'bg-gray-50 text-gray-600',
};

// Si el dato viene en inglés, lo mapeamos, pero usualmente viene en español por el admin
const CATEGORY_LABELS = {
  sales: 'Ventas', technical: 'Técnico', admin: 'Administración', marketing: 'Marketing', other: 'Otros'
};

const DEFAULT_ICONS = { ShieldCheck, FileText, BarChart2, Zap, Wrench, ExternalLink };

export default function Tools() {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [embedded, setEmbedded] = useState(null);

  useEffect(() => {
    // Fetch all, then filter so older records without is_visible defaulting to true are caught
    base44.entities.Tool.list('order', 50)
      .then((data) => {
        const visibleTools = data.filter(t => t.is_visible !== false);
        setTools(visibleTools);
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = ['all', ...new Set(tools.map(t => t.category).filter(Boolean))];
  const filtered = tools.filter(t => activeCategory === 'all' || t.category === activeCategory);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Herramientas"
        subtitle="Acceso a todas las herramientas y utilidades para distribuidores"
      />

      {/* Category filter */}
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide flex-1 items-center mb-6">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors ${
              activeCategory === cat
                ? 'bg-primary text-white shadow-none'
                : 'bg-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            {cat === 'all' ? 'Todas' : CATEGORY_LABELS[cat] || cat}
          </button>
        ))}
      </div>

      {/* Embedded tool */}
      {embedded && (
        <div className="mb-8 bg-card border border-border rounded-2xl overflow-hidden shadow-lg">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/50">
            <p className="font-semibold text-sm">{embedded.name}</p>
            <div className="flex gap-2">
              <a href={embedded.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                <ExternalLink className="w-3.5 h-3.5" /> Abrir en nueva pestaña
              </a>
              <button onClick={() => setEmbedded(null)} className="text-xs text-muted-foreground hover:text-foreground ml-2">✕ Cerrar</button>
            </div>
          </div>
          <iframe src={embedded.url} className="w-full" style={{ height: '600px' }} title={embedded.name} />
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-36 rounded-2xl bg-muted animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Wrench} title="Sin herramientas" description="No hay herramientas disponibles. El administrador puede agregar herramientas desde el panel de administración." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(tool => {
            const catClass = CATEGORY_COLORS[tool.category] || CATEGORY_COLORS.other;
            const Icon = DEFAULT_ICONS[tool.icon] || DEFAULT_ICONS.Wrench;

            return (
              <div key={tool.id} className="bg-white border border-slate-100 shadow-[0_1px_8px_-4px_rgba(0,0,0,0.05)] rounded-2xl p-4 md:p-5 hover:border-primary/20 hover:shadow-md transition-all flex flex-col h-full">
                <div className="flex gap-3 md:gap-4 mb-4 md:mb-5">
                  {/* Icon Box */}
                  <div className={`w-[40px] h-[40px] rounded-xl flex items-center justify-center flex-shrink-0 ${catClass} bg-opacity-40`}>
                    <Icon strokeWidth={1.5} className="w-[18px] h-[18px]" />
                  </div>
                  
                  {/* Text Container */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    <h3 className="font-semibold text-[14px] sm:text-[15px] text-slate-900 tracking-tight leading-tight mb-1">{tool.name}</h3>
                    <p className="text-[12px] text-slate-500 leading-relaxed max-w-sm line-clamp-2 mb-2">
                      {tool.description}
                    </p>
                    
                    {/* Badge */}
                    {tool.category && (
                      <div className="flex items-center mt-1">
                        <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded border border-current border-opacity-20 ${catClass} bg-opacity-30 leading-none`}>
                          {CATEGORY_LABELS[tool.category] || tool.category}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Button Container (Pushed to bottom, no top border) */}
                <div className="mt-auto">
                  {tool.is_embedded ? (
                    <button
                      onClick={() => setEmbedded(tool)}
                      className="w-full py-2 text-[13px] font-medium rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                    >
                      <Zap strokeWidth={2} className="w-3.5 h-3.5" /> Abrir
                    </button>
                  ) : (
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 text-[13px] font-medium rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                    >
                      <ExternalLink strokeWidth={2} className="w-3.5 h-3.5" /> Abrir
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}