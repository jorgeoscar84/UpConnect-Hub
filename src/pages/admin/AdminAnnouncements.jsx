import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Edit2, Megaphone, Copy, Search, Image as ImageIcon, Loader2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const ANNOUNCEMENT_TYPES = [
  { value: 'Actualización', label: 'Actualización' },
  { value: 'Información', label: 'Información' },
  { value: 'Promoción', label: 'Promoción' },
];

const EMPTY = { 
  title: '', 
  content: '', 
  type: 'Información',
  cta_label: '',
  cta_url: '',
  is_featured: false,
  is_published: true 
};

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState(() => localStorage.getItem('admin_announcements_search') || '');

  useEffect(() => {
    localStorage.setItem('admin_announcements_search', search);
  }, [search]);

  // Default negative sort to show newest first if we had dates, but we use generic list
  const load = () => base44.entities.Announcement.list('-created_date', 100).then(setAnnouncements).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (a) => { setEditing(a); setForm({ ...a }); setOpen(true); };
  const duplicate = (a) => {
    setEditing(null);
    const { id, ...rest } = a;
    setForm({ ...rest, title: rest.title + ' (Copia)', is_published: false });
    setOpen(true);
  };

  const toggleStatus = async (a, field) => {
    try {
      const newValue = !a[field];
      await base44.entities.Announcement.update(a.id, { [field]: newValue });
      toast.success(field === 'is_featured' ? (newValue ? 'Destacado activado' : 'Destacado removido') : (newValue ? 'Comunicado publicado' : 'Comunicado archivado'));
      setAnnouncements(announcements.map(ann => ann.id === a.id ? { ...ann, [field]: newValue } : ann));
    } catch (err) {
      toast.error('Error al actualizar estado');
    }
  };

  const save = async () => {
    try {
      setSaving(true);
      if (editing) {
        await base44.entities.Announcement.update(editing.id, form);
        toast.success('Comunicado actualizado');
      } else {
        await base44.entities.Announcement.create(form);
        toast.success('Comunicado publicado');
      }
      setOpen(false);
      load();
    } catch (err) {
      console.error(err);
      toast.error('Error al guardar: ' + (err.message || 'Error desconocido'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    await base44.entities.Announcement.delete(id);
    toast.success('Comunicado eliminado');
    load();
  };

  // Helper to colorize badges like in the screenshot
  const getBadgeVariant = (type) => {
    if (type === 'Actualización') return 'secondary';
    if (type === 'Promoción') return 'destructive';
    return 'outline';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-foreground">Novedades & Comunicados</h2>
          <p className="text-sm text-muted-foreground">Publica anuncios, actualizaciones y promociones</p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-1.5 bg-orange-600 hover:bg-orange-700">
          <Plus className="w-4 h-4" /> Nuevo comunicado
        </Button>
      </div>

      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Buscar comunicados..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {announcements
            .filter(a => 
              a.title?.toLowerCase().includes(search.toLowerCase()) || 
              a.content?.toLowerCase().includes(search.toLowerCase())
            )
            .map(a => (
            <div key={a.id} className="bg-card border border-border/60 rounded-xl px-3 py-2.5 flex gap-3 hover:border-border transition-colors group">
              <Megaphone className="w-4 h-4 text-orange-500/80 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  {a.image_url && (
                    <div className="w-9 h-9 rounded-lg overflow-hidden border border-border/50 flex-shrink-0">
                      <img src={a.image_url} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <p className="font-medium text-[13px] text-foreground leading-none">
                    {a.is_featured && <span className="text-orange-500 mr-1.5">📌</span>}
                    {a.title}
                  </p>
                  <Badge variant={getBadgeVariant(a.type)} className="text-[9px] px-1.5 py-0 h-3.5 font-normal uppercase tracking-wider">
                    {a.type}
                  </Badge>
                  <div className="flex items-center gap-3 ml-auto pr-2">
                    <div className="flex items-center gap-1.5">
                      <Switch checked={a.is_featured || false} onCheckedChange={() => toggleStatus(a, 'is_featured')} className="scale-[0.65] data-[state=checked]:bg-orange-500" />
                      <span className="text-[10px] text-muted-foreground uppercase tracking-tight">Top</span>
                    </div>
                    <div className="flex items-center gap-1.5 border-l border-border/50 pl-2">
                      <Switch checked={a.is_published !== false} onCheckedChange={() => toggleStatus(a, 'is_published')} className="scale-[0.65] data-[state=checked]:bg-orange-500" />
                      <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{a.is_published !== false ? 'On' : 'Off'}</span>
                    </div>
                  </div>
                </div>
                {a.content && <p className="text-[11px] text-muted-foreground truncate leading-relaxed max-w-2xl">{a.content}</p>}
              </div>
              <div className="flex gap-1 flex-shrink-0 items-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => duplicate(a)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Duplicar">
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Editar">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => remove(a.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" title="Eliminar">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {announcements.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No hay novedades. Crea el primer comunicado.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar comunicado' : 'Nuevo comunicado'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Título *</Label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="mt-1" placeholder="Ej: ¡Bienvenidos al nuevo Portal!" />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ANNOUNCEMENT_TYPES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Contenido *</Label>
              <Textarea value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} className="mt-1" rows={5} placeholder="Escribe el mensaje detallado..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Etiqueta del botón CTA</Label>
                <Input value={form.cta_label || ''} onChange={e => setForm({ ...form, cta_label: e.target.value })} className="mt-1" placeholder="Ej: Ver materiales" />
              </div>
              <div>
                <Label>URL del botón CTA</Label>
                <Input value={form.cta_url || ''} onChange={e => setForm({ ...form, cta_url: e.target.value })} className="mt-1" placeholder="Ej: /resources" />
              </div>
            </div>
            <div>
              <Label>Imagen del comunicado</Label>
              <div className="mt-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Input value={form.image_url || ''} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="URL de la imagen o subir..." className="flex-1" />
                  <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border hover:border-primary cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-all">
                    <Upload className="w-4 h-4" />
                    <input type="file" className="hidden" onChange={async (e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      try {
                        toast.info('Subiendo imagen...');
                        const { file_url } = await base44.integrations.Core.UploadFile({ file });
                        setForm(f => ({ ...f, image_url: file_url }));
                        toast.success('Imagen subida');
                      } catch (err) {
                        toast.error('Error al subir imagen');
                      }
                    }} />
                  </label>
                </div>
                {form.image_url && (
                  <div className="w-full aspect-video rounded-xl border border-border overflow-hidden bg-muted">
                    <img src={form.image_url} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-6 pt-2">
              <div className="flex items-center gap-2">
                <Switch checked={form.is_featured || false} onCheckedChange={v => setForm({ ...form, is_featured: v })} className="data-[state=checked]:bg-orange-500" id="is_featured" />
                <Label htmlFor="is_featured">Destacado</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.is_published !== false} onCheckedChange={v => setForm({ ...form, is_published: v })} className="data-[state=checked]:bg-orange-500" id="is_published" />
                <Label htmlFor="is_published">Publicado</Label>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-4">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={save} disabled={saving || !form.title || !form.content} className="bg-orange-600 hover:bg-orange-700 text-white min-w-[100px]">{saving ? 'Guardando...' : 'Guardar'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
