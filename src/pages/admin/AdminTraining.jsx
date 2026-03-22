import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Edit2, Calendar, Copy, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const CATEGORIES = [
  { value: 'presentation', label: 'Presentación', color: '#f97316' }, // orange-500
  { value: 'technical', label: 'Técnico', color: '#a855f7' }, // purple-500
  { value: 'demo', label: 'Demo Software', color: '#3b82f6' }, // blue-500
  { value: 'onboarding', label: 'Onboarding', color: '#10b981' }, // emerald-500
  { value: 'leadership', label: 'Liderazgo', color: '#ef4444' }, // red-500
];

const LEVELS = [
  { value: 'all', label: 'Todos los niveles' },
  { value: 'aspirante', label: 'Aspirante' },
  { value: 'bronce', label: 'Bronce' },
  { value: 'plata', label: 'Plata' },
  { value: 'oro', label: 'Oro' },
  { value: 'platino', label: 'Platino' },
  { value: 'diamante', label: 'Diamante' },
];

const COLORS = [
  { name: 'Naranja', value: '#f97316' },
  { name: 'Púrpura', value: '#a855f7' },
  { name: 'Azul', value: '#3b82f6' },
  { name: 'Verde', value: '#10b981' },
  { name: 'Rojo', value: '#ef4444' },
  { name: 'Gris', value: '#64748b' },
];

const EMPTY = {
  title: '', description: '', date: '', duration_minutes: 60,
  category: 'presentation', target_level: 'all', color_tag: '#f97316',
  meet_url: '', recording_url: '',
  is_recurring: false, product: '', max_attendees: null
};

export default function AdminTraining() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState(() => localStorage.getItem('admin_training_search') || '');

  useEffect(() => {
    localStorage.setItem('admin_training_search', search);
  }, [search]);

  const load = () => base44.entities.TrainingEvent.list('-date', 100).then(setEvents).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (e) => { setEditing(e); setForm({ ...e, date: e.date ? e.date.slice(0, 16) : '' }); setOpen(true); };
  const duplicate = (e) => {
    setEditing(null);
    const { id, ...rest } = e;
    setForm({ ...rest, title: rest.title + ' (Copia)', date: rest.date ? rest.date.slice(0, 16) : '' });
    setOpen(true);
  };

  const toggleRecurring = async (e) => {
    try {
      const newValue = !e.is_recurring;
      await base44.entities.TrainingEvent.update(e.id, { is_recurring: newValue });
      toast.success(newValue ? 'Evento marcado como recurrente' : 'Recurrencia removida');
      setEvents(events.map(ev => ev.id === e.id ? { ...ev, is_recurring: newValue } : ev));
    } catch (err) {
      toast.error('Error al actualizar recurrencia');
    }
  };

  const save = async () => {
    setSaving(true);
    if (editing) {
      await base44.entities.TrainingEvent.update(editing.id, form);
      toast.success('Evento actualizado');
    } else {
      await base44.entities.TrainingEvent.create(form);
      toast.success('Evento creado');
    }
    setSaving(false);
    setOpen(false);
    load();
  };

  const remove = async (id) => {
    await base44.entities.TrainingEvent.delete(id);
    toast.success('Evento eliminado');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-foreground">Capacitaciones & Eventos</h2>
          <p className="text-sm text-muted-foreground">Programa webinars, demos y sesiones de formación</p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-1.5 bg-orange-600 hover:bg-orange-700">
          <Plus className="w-4 h-4" /> Nuevo evento
        </Button>
      </div>

      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Buscar eventos por título o producto..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {events
            .filter(e => 
              e.title?.toLowerCase().includes(search.toLowerCase()) || 
              e.product?.toLowerCase().includes(search.toLowerCase())
            )
            .map(e => (
            <div key={e.id} className="bg-card border border-border/60 rounded-xl px-3 py-2.5 flex items-center gap-3 hover:border-border transition-colors group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="font-medium text-[13px] leading-none">{e.title}</p>
                  <div 
                    className="w-2 h-2 rounded-full shrink-0" 
                    style={{ backgroundColor: e.color_tag || '#64748b' }}
                  />
                  <Badge variant="secondary" className="text-[9px] px-1.2 py-0 h-3.5 font-normal uppercase tracking-tight bg-muted/50 border-border/40">
                    {CATEGORIES.find(c => c.value === e.category)?.label || e.category}
                  </Badge>
                  <Badge variant="outline" className="text-[9px] px-1.2 py-0 h-3.5 font-normal border-primary/20 text-primary uppercase tracking-tight">
                    {LEVELS.find(l => l.value === e.target_level)?.label || e.target_level}
                  </Badge>
                  <div className="flex items-center gap-2 ml-auto pr-2">
                    <Switch checked={e.is_recurring} onCheckedChange={() => toggleRecurring(e)} className="scale-[0.65] data-[state=checked]:bg-primary" />
                    <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{e.is_recurring ? 'On' : 'Off'}</span>
                  </div>
                  {e.product && (
                    <Badge variant="outline" className="text-[9px] px-1.2 py-0 h-3.5 font-normal border-orange-200/50 text-orange-600/80 hidden sm:inline-flex uppercase tracking-tight">
                      {e.product}
                    </Badge>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground truncate opacity-75">
                  <Calendar className="w-3 h-3 inline mr-1 -mt-0.5 opacity-60" />
                  {e.date ? format(new Date(e.date), "d MMM yyyy, HH:mm", { locale: es }) : 'Sin fecha'}
                  {e.duration_minutes && <span className="mx-1">·</span>}
                  {e.duration_minutes && <span>{e.duration_minutes} min</span>}
                </p>
              </div>
              <div className="flex gap-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => duplicate(e)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Duplicar">
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => openEdit(e)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Editar">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => remove(e.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" title="Eliminar">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {events.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No hay eventos. Crea el primero.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar evento' : 'Nuevo evento'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Título *</Label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Categoría</Label>
                <Select value={form.category} onValueChange={v => setForm({ ...form, category: v, color_tag: CATEGORIES.find(c => c.value === v)?.color || form.color_tag })}>
                  <SelectTrigger className="mt-1 h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nivel Sugerido</Label>
                <Select value={form.target_level} onValueChange={v => setForm({ ...form, target_level: v })}>
                  <SelectTrigger className="mt-1 h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LEVELS.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Color del Tag</Label>
              <div className="flex gap-2 mt-1.5 flex-wrap">
                {COLORS.map(c => (
                  <button
                    key={c.value}
                    onClick={() => setForm({ ...form, color_tag: c.value })}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${form.color_tag === c.value ? 'border-foreground scale-110' : 'border-transparent hover:scale-105'}`}
                    style={{ backgroundColor: c.value }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
            <div>
              <Label>Descripción</Label>
              <Textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} className="mt-1" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Fecha y hora *</Label>
                <Input type="datetime-local" value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} className="mt-1" />
              </div>
              <div>
                <Label>Duración (min)</Label>
                <Input type="number" value={form.duration_minutes || ''} onChange={e => setForm({ ...form, duration_minutes: parseInt(e.target.value) })} className="mt-1" />
              </div>
            </div>
            <div>
              <Label>Link de reunión (Meet/Zoom)</Label>
              <Input value={form.meet_url || ''} onChange={e => setForm({ ...form, meet_url: e.target.value })} placeholder="https://meet.google.com/..." className="mt-1" />
            </div>
            <div>
              <Label>URL de Grabación (post-evento)</Label>
              <Input value={form.recording_url || ''} onChange={e => setForm({ ...form, recording_url: e.target.value })} placeholder="https://..." className="mt-1" />
            </div>
            <div>
              <Label>Producto relacionado</Label>
              <Input value={form.product || ''} onChange={e => setForm({ ...form, product: e.target.value })} placeholder="ej: UpConta Pro" className="mt-1" />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.is_recurring} onCheckedChange={v => setForm({ ...form, is_recurring: v })} />
              <Label>Evento recurrente</Label>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={save} disabled={saving || !form.title || !form.date}>{saving ? 'Guardando...' : 'Guardar'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}