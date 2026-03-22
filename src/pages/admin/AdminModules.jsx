import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Eye, EyeOff, Trash2, GripVertical, Edit2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

const MODULE_TYPES = [
  { value: 'brochures', label: 'Brochures/Materiales' },
  { value: 'videos', label: 'Videos & Demos' },
  { value: 'calendar', label: 'Calendario' },
  { value: 'tools', label: 'Herramientas' },
  { value: 'announcements', label: 'Novedades' },
  { value: 'link', label: 'Enlace externo' },
];

const EMPTY = { title: '', description: '', type: 'link', url: '', is_visible: true, order: 0, badge: '' };

export default function AdminModules() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => base44.entities.Module.list('order', 50).then(setModules).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (m) => { setEditing(m); setForm({ ...m }); setOpen(true); };

  const save = async () => {
    setSaving(true);
    if (editing) {
      await base44.entities.Module.update(editing.id, form);
      toast.success('Módulo actualizado');
    } else {
      await base44.entities.Module.create(form);
      toast.success('Módulo creado');
    }
    setSaving(false);
    setOpen(false);
    load();
  };

  const toggleVisible = async (m) => {
    await base44.entities.Module.update(m.id, { is_visible: !m.is_visible });
    toast.success(m.is_visible ? 'Módulo ocultado' : 'Módulo visible');
    load();
  };

  const remove = async (id) => {
    await base44.entities.Module.delete(id);
    toast.success('Módulo eliminado');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-foreground">Módulos del Portal</h2>
          <p className="text-sm text-muted-foreground">Configura qué módulos ven los distribuidores en su dashboard</p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-1.5">
          <Plus className="w-4 h-4" /> Nuevo módulo
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {modules.map(m => (
            <div key={m.id} className="bg-card border border-border/60 rounded-xl px-3 py-2.5 flex items-center gap-3 hover:border-border transition-colors group">
              <GripVertical className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0 cursor-grab active:cursor-grabbing" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="font-medium text-[13px] leading-none">{m.title}</p>
                  {m.badge && (
                    <Badge variant="secondary" className="text-[9px] px-1.2 py-0 h-3.5 font-normal bg-primary/5 text-primary border-primary/10 uppercase tracking-tight">
                      {m.badge}
                    </Badge>
                  )}
                  <div className="flex items-center gap-2 ml-auto pr-2">
                    <Switch checked={m.is_visible} onCheckedChange={() => toggleVisible(m)} className="scale-[0.65] data-[state=checked]:bg-primary" />
                    <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{m.is_visible ? 'Visible' : 'Oculto'}</span>
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground truncate opacity-75 leading-tight">
                  {MODULE_TYPES.find(t => t.value === m.type)?.label || m.type}
                  {m.url && <span className="mx-1.5">·</span>}
                  {m.url && <span className="italic">{m.url}</span>}
                </p>
              </div>
              <div className="flex gap-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(m)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Editar">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => remove(m.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" title="Eliminar">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {modules.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No hay módulos creados. Crea el primero.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar módulo' : 'Nuevo módulo'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Título</Label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Descripción</Label>
              <Input value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MODULE_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {form.type === 'link' && (
              <div>
                <Label>URL</Label>
                <Input value={form.url || ''} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://..." className="mt-1" />
              </div>
            )}
            <div>
              <Label>Badge (ej: Nuevo, Pro)</Label>
              <Input value={form.badge || ''} onChange={e => setForm({ ...form, badge: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Orden</Label>
              <Input type="number" value={form.order || 0} onChange={e => setForm({ ...form, order: parseInt(e.target.value) })} className="mt-1" />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.is_visible} onCheckedChange={v => setForm({ ...form, is_visible: v })} />
              <Label>Visible para distribuidores</Label>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={save} disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}