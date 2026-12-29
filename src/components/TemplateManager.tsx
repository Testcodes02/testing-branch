import { useState } from 'react';
import type { FormEvent } from 'react';
import type { TaskTemplate, Priority, Category } from '../types/task';

export type TemplateFormValues = Pick<TaskTemplate, 'name' | 'title' | 'description' | 'priority' | 'category' | 'dueOffsetDays'>;

interface Props {
  templates: TaskTemplate[];
  onSave: (id: string | undefined, values: TemplateFormValues) => boolean;
  onDelete: (id: string) => void;
  onUse: (template: TaskTemplate) => void;
  initialTemplate?: TaskTemplate | null;
  onCloseForm: () => void;
}

const categories: Category[] = ['Work', 'Personal', 'Study', 'Health', 'Finance', 'Other'];

export function TemplateManager({ templates, onSave, onDelete, onUse, initialTemplate, onCloseForm }: Props) {
  const [editing, setEditing] = useState<TaskTemplate | null>(initialTemplate?.id ? initialTemplate : null);
  const [formOpen, setFormOpen] = useState(Boolean(initialTemplate));
  const [error, setError] = useState('');
  const [name, setName] = useState(initialTemplate?.name || '');
  const [title, setTitle] = useState(initialTemplate?.title || '');
  const [description, setDescription] = useState(initialTemplate?.description || '');
  const [priority, setPriority] = useState<Priority>(initialTemplate?.priority || 'medium');
  const [category, setCategory] = useState<Category>(initialTemplate?.category || 'Work');
  const [dueOffsetDays, setDueOffsetDays] = useState(initialTemplate?.dueOffsetDays?.toString() || '');

  const openForm = (template?: TaskTemplate) => {
    setEditing(template || null);
    setName(template?.name || '');
    setTitle(template?.title || '');
    setDescription(template?.description || '');
    setPriority(template?.priority || 'medium');
    setCategory(template?.category || 'Work');
    setDueOffsetDays(template?.dueOffsetDays?.toString() || '');
    setError('');
    setFormOpen(true);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !title.trim()) {
      setError('Template name and task title are required.');
      return;
    }
    const offset = dueOffsetDays === '' ? undefined : Number(dueOffsetDays);
    const saved = onSave(editing?.id, { name, title, description, priority, category, dueOffsetDays: offset });
    if (saved) {
      setFormOpen(false);
      onCloseForm();
    }
  };

  return <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs" aria-label="Task templates">
    <div className="flex items-center justify-between gap-3">
      <div><h2 className="font-semibold text-slate-900">Task templates</h2><p className="mt-1 text-xs text-slate-500">Reusable starting points for tasks you create often.</p></div>
      <button type="button" onClick={() => openForm()} className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white">Create template</button>
    </div>
    {templates.length === 0 ? <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No templates yet. Create a template to save task details for next time.</p> : <ul className="mt-4 divide-y divide-slate-100">{templates.map(template => <li key={template.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div><p className="text-sm font-medium text-slate-800">{template.name}</p><p className="text-xs text-slate-500">{template.title} · {template.priority} · {template.category}</p></div>
      <div className="flex gap-2"><button type="button" onClick={() => onUse(template)} className="text-xs font-medium text-indigo-700">Use template</button><button type="button" onClick={() => openForm(template)} className="text-xs text-slate-600">Edit</button><button type="button" onClick={() => onDelete(template.id)} className="text-xs text-rose-600">Delete</button></div>
    </li>)}</ul>}
    {formOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"><form onSubmit={submit} className="w-full max-w-lg space-y-3 rounded-2xl bg-white p-6 shadow-xl" aria-label="Template form">
      <h3 className="text-lg font-semibold">{editing ? 'Edit template' : 'Create template'}</h3>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <label className="block text-xs font-medium">Template name<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={name} onChange={event => setName(event.target.value)} /></label>
      <label className="block text-xs font-medium">Task title<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={title} onChange={event => setTitle(event.target.value)} /></label>
      <label className="block text-xs font-medium">Description<textarea className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={description} onChange={event => setDescription(event.target.value)} /></label>
      <div className="grid grid-cols-2 gap-3"><label className="text-xs font-medium">Priority<select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={priority} onChange={event => setPriority(event.target.value as Priority)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
      <label className="text-xs font-medium">Category<select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={category} onChange={event => setCategory(event.target.value as Category)}>{categories.map(item => <option key={item}>{item}</option>)}</select></label></div>
      <label className="block text-xs font-medium">Due date offset (days, optional)<input type="number" min="0" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={dueOffsetDays} onChange={event => setDueOffsetDays(event.target.value)} /></label>
      <div className="flex justify-end gap-2"><button type="button" onClick={() => { setFormOpen(false); onCloseForm(); }} className="rounded-lg px-3 py-2 text-sm text-slate-600">Cancel</button><button className="rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white">Save template</button></div>
    </form></div>}
  </section>;
}
