import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Video, Play, Search, ExternalLink, Copy, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';

function getYouTubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?\s]+)/);
  return match ? match[1] : null;
}

export default function Videos() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (e, url, id) => {
    e.stopPropagation();
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success('Enlace copiado al portapapeles');
    setTimeout(() => setCopiedId(null), 2000);
  };

  useEffect(() => {
    base44.entities.Resource.filter({ is_published: true, type: 'video' }, '-created_date', 50)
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
        title="Videos & Demostraciones"
        subtitle="Tutoriales, demos de producto y capacitaciones grabadas"
      />

      <div className="flex flex-col md:flex-row gap-4 mb-8 md:items-center">
        <div className="relative w-full md:w-[340px] flex-shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Buscar videos..."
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

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black border-none shadow-2xl">
          <DialogHeader className="p-4 bg-slate-900 border-b border-slate-800 absolute top-0 w-full z-10 bg-opacity-90 backdrop-blur-sm shadow-sm transition-opacity opacity-0 hover:opacity-100">
            <DialogTitle className="text-white text-sm font-medium">{selected?.title}</DialogTitle>
          </DialogHeader>
          <div className="aspect-video w-full bg-black relative">
            {selected && getYouTubeId(selected.url) ? (
              <iframe
                src={`https://www.youtube.com/embed/${getYouTubeId(selected.url)}?autoplay=1&rel=0`}
                className="w-full h-full pt-12 md:pt-0"
                allowFullScreen
                allow="autoplay; encrypted-media; picture-in-picture"
              />
            ) : selected ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 p-6">
                <Video className="w-16 h-16 text-slate-700 mb-6" />
                <a href={selected.url} target="_blank" rel="noopener noreferrer">
                  <Button className="gap-2 bg-orange-600 hover:bg-orange-700 text-white font-medium">
                    <ExternalLink className="w-4 h-4" /> Abrir video en plataforma externa
                  </Button>
                </a>
              </div>
            ) : null}
          </div>
          {selected && selected.description && (
            <div className="p-4 md:p-5 bg-slate-900 border-t border-slate-800">
              <div className="flex items-start justify-between gap-4">
                <p className="text-slate-300 text-[13px] leading-relaxed max-w-3xl">{selected.description}</p>
                <Button 
                  onClick={(e) => handleCopy(e, selected.url, 'modal')}
                  variant="outline" 
                  size="sm"
                  className="bg-transparent border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white shrink-0 sm:flex hidden"
                >
                  {copiedId === 'modal' ? <Check className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />}
                  {copiedId === 'modal' ? 'Copiado' : 'Copiar enlace'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Video} title="Sin videos" description="No hay videos disponibles aún. El administrador puede agregar videos desde el panel de administración." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(r => {
            const ytId = getYouTubeId(r.url);
            return (
              <div
                key={r.id}
                onClick={() => setSelected(r)}
                className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-md hover:border-primary/20 transition-all cursor-pointer group"
              >
                <div className="relative aspect-video bg-muted">
                  {ytId ? (
                    <img
                      src={`https://img.youtube.com/vi/${ytId}/mqdefault.jpg`}
                      alt={r.title}
                      className="w-full h-full object-cover"
                    />
                  ) : r.thumbnail_url ? (
                    <img src={r.thumbnail_url} alt={r.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Video className="w-10 h-10 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                      <Play className="w-5 h-5 text-foreground ml-0.5" />
                    </div>
                  </div>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <p className="font-semibold text-[14px] text-slate-900 leading-snug mb-1">{r.title}</p>
                  {r.description && <p className="text-[13px] text-slate-500 line-clamp-2 mb-3">{r.description}</p>}
                  
                  <div className="mt-auto flex items-center justify-between pt-2">
                    {r.category ? (
                      <Badge variant="secondary" className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 font-medium hover:bg-slate-200 border-none">{r.category}</Badge>
                    ) : <span />}
                    <button
                      onClick={(e) => handleCopy(e, r.url, r.id)}
                      className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                      title="Copiar enlace"
                    >
                      {copiedId === r.id ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </button>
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