import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Edit2, Play, Copy, ExternalLink, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const VIDEO_CATEGORIES = [
  { value: 'Tutorial', label: 'Tutorial' },
  { value: 'Demo', label: 'Demo de Producto' },
  { value: 'Capacitación', label: 'Capacitación' },
  { value: 'Caso de Uso', label: 'Caso de Uso' },
  { value: 'Otro', label: 'Otro' },
];

const EMPTY = { 
  title: '', 
  description: '', 
  type: 'video', 
  url: '', 
  category: 'Tutorial', 
  is_published: true, 
  thumbnail_url: '' 
};

function getYouTubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?\s]+)/);
  return match ? match[1] : null;
}

export default function AdminVideos() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    base44.entities.Resource.filter({ type: 'video' }, '-created_date', 100)
      .then(setVideos)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (v) => { setEditing(v); setForm({ ...v }); setOpen(true); };
  
  const duplicate = (v) => {
    setEditing(null);
    const { id, ...rest } = v;
    setForm({ ...rest, title: rest.title + ' (Copia)', is_published: false });
    setOpen(true);
  };

  const togglePublished = async (v) => {
    try {
      const newValue = !v.is_published;
      await base44.entities.Resource.update(v.id, { is_published: newValue });
      toast.success(newValue ? 'Video publicado' : 'Video ocultado (Borrador)');
      setVideos(videos.map(item => item.id === v.id ? { ...item, is_published: newValue } : item));
    } catch (err) {
      toast.error('Error al actualizar estado');
    }
  };

  const save = async () => {
    try {
      setSaving(true);
      if (editing) {
        await base44.entities.Resource.update(editing.id, form);
        toast.success('Video actualizado');
      } else {
        await base44.entities.Resource.create({ ...form, type: 'video' });
        toast.success('Video guardado');
      }
      setOpen(false);
      load();
    } catch (err) {
      toast.error('Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('¿Eliminar este video?')) return;
    await base44.entities.Resource.delete(id);
    toast.success('Video eliminado');
    load();
  };

  const filtered = videos.filter(v => 
    v.title?.toLowerCase().includes(search.toLowerCase()) || 
    v.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-foreground text-lg">Videos & Demos</h2>
          <p className="text-sm text-muted-foreground">Gestiona los videos y tutoriales para los distribuidores</p>
        </div>
        <Button onClick={openCreate} className="bg-orange-600 hover:bg-orange-700 gap-2">
          <Plus className="w-4 h-4" /> Nuevo Video
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Buscar por título o categoría..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />)}</div>
      ) : (
        <div className="grid gap-3">
          {filtered.map(v => {
            const ytId = getYouTubeId(v.url);
            return (
              <div key={v.id} className="bg-card border border-border/60 rounded-xl p-2.5 flex items-center gap-4 hover:border-border transition-colors group">
                <div className="w-20 h-12 bg-muted rounded-lg overflow-hidden flex-shrink-0 relative border border-border/40">
                  {ytId ? (
                    <img src={`https://img.youtube.com/vi/${ytId}/mqdefault.jpg`} className="w-full h-full object-cover" alt="" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Play className="w-4 h-4" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-medium text-[13px] truncate leading-none">{v.title}</h3>
                    <Badge variant="secondary" className="text-[9px] px-1.2 py-0 h-3.5 font-normal uppercase tracking-tight">{v.category}</Badge>
                    <div className="flex items-center gap-2 ml-auto pr-2">
                      <Switch checked={v.is_published} onCheckedChange={() => togglePublished(v)} className="scale-[0.65] data-[state=checked]:bg-orange-500" />
                      <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{v.is_published ? 'On' : 'Off'}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground truncate max-w-sm opacity-70 italic">{v.url}</p>
                </div>

                <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => duplicate(v)} title="Duplicar" className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => openEdit(v)} title="Editar" className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => remove(v.id)} title="Eliminar" className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-10 border border-dashed rounded-xl text-muted-foreground">
              No se encontraron videos.
            </div>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar Video' : 'Nuevo Video'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Título *</Label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Ej: Demo UpConta Pro" className="mt-1" />
            </div>
            <div>
              <Label>Categoría</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {VIDEO_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>URL del Video (YouTube / Vimeo) *</Label>
              <Input value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." className="mt-1" />
            </div>
            <div>
              <Label>Descripción</Label>
              <Textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="mt-1" placeholder="Breve descripción del video..." />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <Switch checked={form.is_published} onCheckedChange={v => setForm({ ...form, is_published: v })} className="data-[state=checked]:bg-orange-500" />
              <Label>Publicar inmediatamente</Label>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={save} disabled={saving || !form.title || !form.url} className="bg-orange-600 hover:bg-orange-700 min-w-[80px]">
                {saving ? 'Guardando...' : 'Guardar'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
