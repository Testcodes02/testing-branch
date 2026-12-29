import { useEffect, useState } from 'react';
import type { TaskTemplate } from '../types/task';

const STORAGE_KEY = 'task_tracker_templates_v1';

type TemplateInput = Omit<TaskTemplate, 'id' | 'createdAt'>;

export function useTemplates() {
  const [templates, setTemplates] = useState<TaskTemplate[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed
          .filter((item): item is TaskTemplate => Boolean(item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.title === 'string'))
          .map(item => ({
            ...item,
            priority: ['low', 'medium', 'high'].includes(item.priority) ? item.priority : 'medium',
            category: ['Work', 'Personal', 'Study', 'Health', 'Finance', 'Other'].includes(item.category) ? item.category : 'Other'
          }));
      }
    } catch (error) {
      console.error('Failed to load templates from localStorage', error);
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Failed to save templates to localStorage', error);
    }
  }, [templates]);

  const addTemplate = (data: TemplateInput) => {
    if (!data.name.trim() || !data.title.trim()) return false;
    const template: TaskTemplate = {
      ...data,
      id: 'template-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      name: data.name.trim(),
      title: data.title.trim(),
      description: data.description?.trim() || undefined,
      createdAt: new Date().toISOString()
    };
    setTemplates(current => [template, ...current]);
    return true;
  };

  const updateTemplate = (id: string, data: TemplateInput) => {
    if (!data.name.trim() || !data.title.trim()) return false;
    setTemplates(current => current.map(template => template.id === id ? {
      ...template,
      ...data,
      name: data.name.trim(),
      title: data.title.trim(),
      description: data.description?.trim() || undefined
    } : template));
    return true;
  };

  const deleteTemplate = (id: string) => setTemplates(current => current.filter(template => template.id !== id));

  return { templates, addTemplate, updateTemplate, deleteTemplate };
}

