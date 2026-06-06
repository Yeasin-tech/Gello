import React, { useState } from 'react';
import { useTemplates, EmailTemplate } from '../hooks/useTemplates';
import { BookTemplate, Plus, Edit2, Trash2, Save, X, Search } from 'lucide-react';

export default function TemplateManager() {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useTemplates();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', subject: '', text: '' });
  const [isCreating, setIsCreating] = useState(false);

  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const startCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setFormData({ name: '', subject: '', text: '' });
  };

  const startEdit = (template: EmailTemplate) => {
    setEditingId(template.id);
    setIsCreating(false);
    setFormData({ name: template.name, subject: template.subject, text: template.text });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setIsCreating(false);
    setFormData({ name: '', subject: '', text: '' });
  };

  const handleSave = () => {
    if (!formData.name.trim()) return;
    
    if (isCreating) {
      addTemplate(formData);
    } else if (editingId) {
      updateTemplate(editingId, formData);
    }
    
    cancelEdit();
  };

  const inputClass = "w-full border border-zinc-200 px-3.5 py-2.5 rounded-lg text-sm text-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all bg-white placeholder:text-zinc-400 shadow-sm";

  return (
    <div className="flex flex-col h-full bg-white border border-zinc-200 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.03)] overflow-hidden">
      <div className="p-5 border-b border-zinc-100 flex items-center justify-between shrink-0">
        <h2 className="font-semibold text-zinc-900 flex items-center gap-2">
          <BookTemplate className="w-5 h-5 text-zinc-400" /> Message Templates
        </h2>
        {!isCreating && !editingId && (
          <button 
            onClick={startCreate}
            className="text-xs bg-zinc-900 hover:bg-black text-white px-4 py-2 rounded-lg flex items-center gap-1.5 font-bold transition-all shadow-md"
          >
            <Plus className="w-4 h-4" /> New Template
          </button>
        )}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Editor Pane (if creating or editing) */}
        {(isCreating || editingId) ? (
          <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 overflow-y-auto custom-scrollbar bg-[#FAFAFA]">
             <div className="flex items-center justify-between">
                <h3 className="font-bold text-zinc-800 text-sm tracking-tight">
                   {isCreating ? "Create New Template" : "Edit Template"}
                </h3>
             </div>
             
             <div className="space-y-6 max-w-3xl">
                 <div>
                   <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Internal Name</label>
                   <input
                     value={formData.name}
                     onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
                     placeholder="e.g., Monthly Newsletter"
                     className={inputClass}
                   />
                 </div>
                 
                 <div>
                   <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Subject Line</label>
                   <input
                     value={formData.subject}
                     onChange={(e) => setFormData(prev => ({...prev, subject: e.target.value}))}
                     placeholder="Email subject..."
                     className={inputClass}
                   />
                 </div>
    
                 <div className="flex flex-col">
                   <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Message Body</label>
                   <textarea
                     value={formData.text}
                     onChange={(e) => setFormData(prev => ({...prev, text: e.target.value}))}
                     placeholder="Write your recurring message here..."
                     className="w-full min-h-[300px] border border-zinc-200 px-4 py-3 rounded-lg text-sm font-mono focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 resize-y bg-white text-zinc-800 shadow-sm transition-all"
                   />
                 </div>
    
                 <div className="flex gap-3 justify-end pt-4 shrink-0">
                   <button 
                     onClick={cancelEdit}
                    className="px-5 py-2.5 text-zinc-600 font-bold text-sm hover:bg-zinc-100 rounded-lg transition-colors border border-transparent hover:border-zinc-200"
                   >
                     Cancel
                   </button>
                   <button 
                     onClick={handleSave}
                     disabled={!formData.name.trim()}
                     className="px-6 py-2.5 bg-zinc-900 hover:bg-black disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-bold text-sm rounded-lg shadow-md transition-all flex items-center gap-2"
                   >
                     <Save className="w-4 h-4" /> Save Template
                   </button>
                 </div>
             </div>
          </div>
        ) : (
          <div className="flex-1 flex col flex-col bg-[#FAFAFA]">
            <div className="p-5 border-b border-zinc-100 bg-white shrink-0">
                <div className="relative max-w-md">
                    <Search className="w-4 h-4 absolute left-3.5 top-3 text-zinc-400" />
                    <input 
                       value={searchTerm}
                       onChange={(e) => setSearchTerm(e.target.value)}
                       placeholder="Search templates..."
                       className="w-full pl-10 pr-4 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/5 transition-all bg-[#FAFAFA] focus:bg-white shadow-inner"
                    />
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 custom-scrollbar max-w-5xl mx-auto w-full">
               {filteredTemplates.length === 0 ? (
                 <div className="text-center text-zinc-400 mt-16">
                    <BookTemplate className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p className="text-sm font-medium">No templates found.</p>
                 </div>
               ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {filteredTemplates.map(template => (
                        <div key={template.id} className="bg-white border border-zinc-200 rounded-xl p-5 hover:border-zinc-400 hover:shadow-md transition-all group flex flex-col">
                           <div className="flex justify-between items-start mb-3">
                              <h3 className="font-bold text-zinc-900">{template.name}</h3>
                              <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                 <button onClick={() => startEdit(template)} className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors">
                                    <Edit2 className="w-4 h-4" />
                                 </button>
                                 <button onClick={() => deleteTemplate(template.id)} className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                 </button>
                              </div>
                           </div>
                           <p className="text-xs text-zinc-600 mb-3 truncate bg-zinc-50 px-2.5 py-1.5 rounded border border-zinc-100"><span className="font-bold text-zinc-900">Subject:</span> {template.subject}</p>
                           <p className="text-xs text-zinc-500 line-clamp-3 italic leading-relaxed flex-1 font-mono">{template.text}</p>
                        </div>
                     ))}
                 </div>
               )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
