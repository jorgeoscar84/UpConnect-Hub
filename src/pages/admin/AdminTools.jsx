import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Edit2, Copy, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const CATEGORIES = [
  { value: 'Ventas', label: 'Ventas' },
  { value: 'Técnico', label: 'Técnico' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'General', label: 'General' },
];

const EMPTY = { 
  name: '', 
  description: '', 
  url: '', 
  category: 'Ventas', 
  order: 1, 
  is_embedded: false, 
  is_visible: true 
};

export default function AdminTools() {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState(() => localStorage.getItem('admin_tools_search') || '');

  useEffect(() => {
    localStorage.setItem('admin_tools_search', search);
  }, [search]);

  const load = () => base44.entities.Tool.list('order', 100).then(setTools).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (t) => { setEditing(t); setForm({ ...t }); setOpen(true); };
  const duplicate = (t) => {
    setEditing(null);
    const { id, ...rest } = t;
    setForm({ ...rest, name: rest.name + ' (Copia)' });
    setOpen(true);
  };

  const toggleVisibility = async (t) => {
    try {
      await base44.entities.Tool.update(t.id, { is_visible: !t.is_visible });
      toast.success(t.is_visible ? 'Herramienta ocultada' : 'Herramienta visible');
      setTools(tools.map(tool => tool.id === t.id ? { ...tool, is_visible: !t.is_visible } : tool));
    } catch (err) {
      toast.error('Error al actualizar visibilidad');
    }
  };

  const save = async () => {
    try {
      setSaving(true);
      if (editing) {
        await base44.entities.Tool.update(editing.id, form);
        toast.success('Herramienta actualizada');
      } else {
        await base44.entities.Tool.create(form);
        toast.success('Herramienta creada');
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
    await base44.entities.Tool.delete(id);
    toast.success('Herramienta eliminada');
    load();
  };

  const filtered = tools.filter(t => 
    t.name?.toLowerCase().includes(search.toLowerCase()) || 
    t.description?.toLowerCase().includes(search.toLowerCase()) ||
    t.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-foreground">Herramientas & Enlaces</h2>
          <p className="text-sm text-muted-foreground">Gestiona las herramientas externas y utilidades</p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-1.5 bg-orange-600 hover:bg-orange-700">
          <Plus className="w-4 h-4" /> Nueva herramienta
        </Button>
      </div>

      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Buscar herramientas..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(t => (
            <div key={t.id} className="bg-card border border-border/60 rounded-xl px-3 py-2.5 flex items-center gap-3 hover:border-border transition-colors group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="font-medium text-[13px] leading-none">{t.name}</p>
                  <Badge variant="secondary" className="text-[9px] px-1.2 py-0 h-3.5 font-normal uppercase tracking-tight bg-slate-800 text-white hover:bg-slate-700 border-none">{t.category}</Badge>
                  <div className="flex items-center gap-2 ml-auto pr-2">
                    <Switch checked={t.is_visible} onCheckedChange={() => toggleVisibility(t)} className="scale-[0.65] data-[state=checked]:bg-orange-500" />
                    <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{t.is_visible ? 'On' : 'Off'}</span>
                  </div>
                </div>
                {(t.description || t.url) && (
                  <p className="text-[10px] text-muted-foreground truncate max-w-xl opacity-75">
                    {t.description && <span className="mr-2">{t.description}</span>}
                    {t.url && <span className="italic">({t.url})</span>}
                  </p>
                )}
              </div>
              <div className="flex gap-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => duplicate(t)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Duplicar">
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Editar">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => remove(t.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" title="Eliminar">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {tools.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No hay herramientas. Crea la primera.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar herramienta' : 'Nueva herramienta'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nombre *</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="mt-1 border-orange-200 focus-visible:ring-orange-500" />
            </div>
            <div>
              <Label>Descripción</Label>
              <Textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} className="mt-1" rows={3} />
            </div>
            <div>
              <Label>URL *</Label>
              <Input value={form.url || ''} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://..." className="mt-1" />
            </div>
            <div>
              <Label>Categoría</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Orden</Label>
              <Input type="number" value={form.order || 0} onChange={e => setForm({ ...form, order: parseInt(e.target.value) })} className="mt-1" />
            </div>
            <div className="flex items-center gap-6 pt-2">
              <div className="flex items-center gap-2">
                <Switch checked={form.is_embedded} onCheckedChange={v => setForm({ ...form, is_embedded: v })} />
                <Label>Embebida en portal</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.is_visible} onCheckedChange={v => setForm({ ...form, is_visible: v })} className="data-[state=checked]:bg-orange-500" />
                <Label>Visible</Label>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-4">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={save} disabled={saving || !form.name || !form.url} className="bg-orange-600 hover:bg-orange-700 text-white">{saving ? 'Guardando...' : 'Guardar'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
