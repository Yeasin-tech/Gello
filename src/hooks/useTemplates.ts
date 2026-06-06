import { useState, useEffect } from 'react';

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  text: string;
  createdAt: string;
}

export function useTemplates() {
  const [templates, setTemplates] = useState<EmailTemplate[]>(() => {
    const saved = localStorage.getItem('akshate_email_templates');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('akshate_email_templates', JSON.stringify(templates));
  }, [templates]);

  const addTemplate = (template: Omit<EmailTemplate, 'id' | 'createdAt'>) => {
    const newTemplate: EmailTemplate = {
      ...template,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
    };
    setTemplates(prev => [newTemplate, ...prev]);
  };

  const updateTemplate = (id: string, updates: Partial<Omit<EmailTemplate, 'id' | 'createdAt'>>) => {
    setTemplates(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTemplate = (id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  return { templates, addTemplate, updateTemplate, deleteTemplate };
}
