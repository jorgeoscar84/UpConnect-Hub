import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Download, Search, FileText, ExternalLink, Copy, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';

// In a real app we would get the file size from the server. Mocking for UI display parity.
const getMockSize = (id) => {
  const num = parseInt(id.replace(/\D/g, '').slice(0, 2)) || 24;
  return `${(num / 10).toFixed(1)} MB`;
};

// Categories don't use dynamic colors anymore based on the mockup. They are pure black badges.
const CATEGORY_COLORS = {};

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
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
    // Both 'document' and undefined types could be standard resources
    base44.entities.Resource.list('-created_date', 100)
      .then(data => {
        // Filter out videos, since they go to Videos.jsx
        return data.filter(r => r.is_published && r.type !== 'video');
      })
      .then(setResources)
      .finally(() => setLoading(false));
  }, []);

  const categories = ['all', ...new Set(resources.map(r => r.category).filter(Boolean))];

  const filtered = resources.filter(r => {
    const matchesSearch = r.title?.toLowerCase().includes(search.toLowerCase()) || 
                          r.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'all' || r.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Materiales & Brochures"
        subtitle="Descarga presentaciones, fichas de producto y materiales de venta"
      />

      <div className="flex flex-col md:flex-row gap-4 mb-8 md:items-center">
        <div className="relative w-full md:w-[340px] flex-shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Buscar materiales..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 h-[38px] rounded-[10px] bg-white border-slate-200 shadow-sm text-[13px] text-slate-600 focus-visible:ring-primary/20 placeholder:text-slate-400"
          />
        </div>

        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide flex-1 items-center">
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
              {cat === 'all' ? 'Todos' : cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={FileText} title="Sin materiales" description="No hay materiales disponibles que coincidan con tu búsqueda." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(r => {
            const link = r.file_url || r.url || '#';
            const isExternal = link.startsWith('http');
            return (
              <div key={r.id} className="bg-white border border-slate-100 shadow-[0_1px_8px_-4px_rgba(0,0,0,0.05)] rounded-2xl p-4 md:p-5 hover:border-primary/20 hover:shadow-md transition-all flex flex-col h-full">
                <div className="flex items-start justify-between gap-3 md:gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[14px] sm:text-[15px] text-slate-900 tracking-tight leading-tight mb-1.5 line-clamp-2">{r.title}</h3>
                    {r.description && <p className="text-[12px] text-slate-500 leading-relaxed line-clamp-2">{r.description}</p>}
                  </div>
                  <div className="flex flex-col gap-2">
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Descargar/Abrir"
                      className="flex-shrink-0 w-[36px] h-[36px] rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center hover:bg-orange-100 transition-colors"
                    >
                      {isExternal && !r.file_url ? <ExternalLink strokeWidth={1.5} className="w-[16px] h-[16px]" /> : <Download strokeWidth={1.5} className="w-[16px] h-[16px]" />}
                    </a>
                    <button
                      onClick={(e) => handleCopy(e, link, r.id)}
                      title="Copiar enlace"
                      className="flex-shrink-0 w-[36px] h-[36px] rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center hover:bg-slate-100 transition-colors"
                    >
                      {copiedId === r.id ? <Check strokeWidth={2} className="w-[16px] h-[16px] text-green-600" /> : <Copy strokeWidth={1.5} className="w-[16px] h-[16px]" />}
                    </button>
                  </div>
                </div>
                
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {r.category && (
                     <span className="inline-block text-[10px] font-medium px-2 py-0.5 bg-slate-900 text-white rounded leading-none">
                       {r.category}
                     </span>
                  )}
                  <span className="text-[11px] font-medium text-slate-400">{getMockSize(r.id)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
