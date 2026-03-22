import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Edit2, Upload, Loader2, Copy, Search, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const TYPES = [
  { value: 'brochure', label: 'Brochure/Folleto' },
  { value: 'document', label: 'Documento' },
  { value: 'video', label: 'Video' },
  { value: 'tool_link', label: 'Herramienta externa' },
  { value: 'other', label: 'Otro' },
];

const EMPTY = { title: '', description: '', type: 'brochure', url: '', category: '', is_published: true, file_size: '' };

export default function AdminResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState(() => localStorage.getItem('admin_resources_search') || '');

  useEffect(() => {
    localStorage.setItem('admin_resources_search', search);
  }, [search]);
  const [uploading, setUploading] = useState(false);
  const [filterType, setFilterType] = useState('all');

  const load = () => base44.entities.Resource.list('-created_date', 100).then(setResources).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (r) => { setEditing(r); setForm({ ...r }); setOpen(true); };
  const duplicate = (r) => {
    setEditing(null);
    const { id, ...rest } = r;
    setForm({ ...rest, title: rest.title + ' (Copia)', is_published: false });
    setOpen(true);
  };

  const togglePublished = async (r) => {
    try {
      await base44.entities.Resource.update(r.id, { is_published: !r.is_published });
      toast.success(r.is_published ? 'Recurso archivado (Borrador)' : 'Recurso publicado exitosamente');
      setResources(resources.map(res => res.id === r.id ? { ...res, is_published: !r.is_published } : res));
    } catch (err) {
      toast.error('Error al actualizar estado del recurso');
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setUploading(true);
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setForm(f => ({ ...f, url: file_url, file_size: `${(file.size / 1024).toFixed(0)} KB` }));
      toast.success('Archivo simulado localmente');
    } catch (err) {
      console.error(err);
      toast.error('Ocurrió un error al subir el archivo');
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    try {
      setSaving(true);
      if (editing) {
        await base44.entities.Resource.update(editing.id, form);
        toast.success('Recurso actualizado');
      } else {
        await base44.entities.Resource.create(form);
        toast.success('Recurso creado');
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
    await base44.entities.Resource.delete(id);
    toast.success('Recurso eliminado');
    load();
  };

  const filtered = filterType === 'all' ? resources : resources.filter(r => r.type === filterType);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-foreground">Recursos & Materiales</h2>
          <p className="text-sm text-muted-foreground">Brochures, documentos, videos y herramientas</p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-1.5">
          <Plus className="w-4 h-4" /> Nuevo recurso
        </Button>
      </div>

      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Buscar recursos por título o categoría..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          className="pl-9"
        />
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {['all', ...TYPES.map(t => t.value)].map(t => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filterType === t ? 'bg-orange-600 text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {t === 'all' ? 'Todos' : TYPES.find(x => x.value === t)?.label || t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-14 rounded-xl bg-muted animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {resources
            .filter(r => filterType === 'all' || r.type === filterType)
            .filter(r => 
              r.title?.toLowerCase().includes(search.toLowerCase()) || 
              r.category?.toLowerCase().includes(search.toLowerCase())
            )
            .map(r => (
            <div key={r.id} className="bg-card border border-border/60 rounded-xl px-3 py-2.5 flex items-center gap-3 hover:border-border transition-colors group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="font-medium text-[13px] leading-none">{r.title}</p>
                  <Badge variant="secondary" className="text-[9px] px-1.2 py-0 h-3.5 font-normal uppercase tracking-tight">
                    {TYPES.find(t => t.value === r.type)?.label || r.type}
                  </Badge>
                  <div className="flex items-center gap-2 ml-auto pr-2">
                    <Switch checked={r.is_published} onCheckedChange={() => togglePublished(r)} className="scale-[0.65] data-[state=checked]:bg-orange-500" />
                    <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{r.is_published ? 'On' : 'Off'}</span>
                  </div>
                  {r.category && (
                    <Badge variant="outline" className="text-[9px] px-1.2 py-0 h-3.5 font-normal border-orange-200/50 text-orange-600/80 hidden sm:inline-flex uppercase tracking-tight">
                      {r.category}
                    </Badge>
                  )}
                </div>
                {(r.description || r.url) && (
                  <p className="text-[10px] text-muted-foreground truncate max-w-xl opacity-75">
                    {r.description && <span className="mr-2">{r.description}</span>}
                    {r.url && <span className="italic">({r.url})</span>}
                  </p>
                )}
              </div>
              <div className="flex gap-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => duplicate(r)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Duplicar">
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Editar">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => remove(r.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" title="Eliminar">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No hay recursos. Crea el primero.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar recurso' : 'Nuevo recurso'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Título *</Label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Tipo *</Label>
              <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Descripción</Label>
              <Textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} className="mt-1" rows={2} />
            </div>
            <div>
              <Label>URL / Enlace</Label>
              <Input value={form.url || ''} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://..." className="mt-1" />
            </div>
            <div>
              <Label>O subir archivo</Label>
              <div className="mt-1 flex items-center gap-2">
                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border hover:border-primary cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-all">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploading ? 'Subiendo...' : 'Seleccionar archivo'}
                  <input type="file" className="hidden" onChange={handleFile} disabled={uploading} />
                </label>
                {form.url && <span className="text-xs text-green-600 truncate max-w-xs">✓ Archivo listo</span>}
              </div>
            </div>
            <div>
              <Label>Categoría</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Seleccionar categoría" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="UpConta Pro">UpConta Pro</SelectItem>
                  <SelectItem value="Facturación Electrónica">Facturación Electrónica</SelectItem>
                  <SelectItem value="Ventas">Ventas</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="General">General</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>URL Miniatura</Label>
              <Input value={form.thumbnail_url || ''} onChange={e => setForm({ ...form, thumbnail_url: e.target.value })} placeholder="https://..." className="mt-1" />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.is_published} onCheckedChange={v => setForm({ ...form, is_published: v })} />
              <Label>Publicado</Label>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={save} disabled={saving || !form.title || !form.url}>{saving ? 'Guardando...' : 'Guardar'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}