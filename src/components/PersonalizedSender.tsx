import React, { useState } from 'react';
import { Send, Server, Users, FileText, CheckCircle2, AlertCircle, Loader2, Edit3, ArrowRight } from 'lucide-react';
import { SmtpConfig } from '../hooks/useSmtpConfig';
import SmtpSettingsPanel from './SmtpSettingsPanel';
import { useCampaignHistory } from '../hooks/useCampaignHistory';
import { useTemplates } from '../hooks/useTemplates';
import { BookTemplate } from 'lucide-react';

export default function PersonalizedSender({ smtp, updateSmtp }: { smtp: SmtpConfig, updateSmtp: (u: Partial<SmtpConfig>) => void }) {
  const [recipientsInput, setRecipientsInput] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  
  const { addCampaign } = useCampaignHistory();
  const { templates } = useTemplates();

  const [personalizedMessages, setPersonalizedMessages] = useState<Record<string, { subject: string; text: string }>>({});
  const [globalSubject, setGlobalSubject] = useState('');

  const applyTemplateToAll = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const templateId = e.target.value;
    if (!templateId) return;
    const template = templates.find(t => t.id === templateId);
    if (template) {
      const nextMessages = { ...personalizedMessages };
      recipients.forEach(r => {
          if (nextMessages[r]) {
             nextMessages[r].subject = template.subject;
             nextMessages[r].text = template.text;
          }
      });
      setPersonalizedMessages(nextMessages);
      setGlobalSubject(template.subject);
    }
  };

  const [results, setResults] = useState<{
    successful: string[];
    failed: { email: string; error: string }[];
  } | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const cleanRecipients = (raw: string) => {
    return raw.split(/[\n,;]+/)
      .map((r) => r.trim())
      .filter((r) => r.length > 0 && r.includes('@'));
  };

  const recipients = cleanRecipients(recipientsInput);

  const handleNextStep = () => {
    if (recipients.length === 0) {
        setErrorStatus("Please enter at least one valid email.");
        return;
    }
    if (recipients.length > 500) {
        setErrorStatus("Please limit to 500 recipients for personalized messages to avoid browser lag.");
        return;
    }
    
    setErrorStatus(null);
    
    // Initialize empty message structures for any new emails
    const nextMessages = { ...personalizedMessages };
    recipients.forEach(r => {
        if (!nextMessages[r]) {
            nextMessages[r] = { subject: globalSubject || '', text: '' };
        }
    });
    setPersonalizedMessages(nextMessages);
    
    setStep(2);
  };

  const updateMessage = (email: string, key: 'subject' | 'text', val: string) => {
      setPersonalizedMessages(prev => ({
          ...prev,
          [email]: { ...prev[email], [key]: val }
      }));
  };

  const applyGlobalSubject = () => {
      if (!globalSubject) return;
      const nextMessages = { ...personalizedMessages };
      recipients.forEach(r => {
          if (nextMessages[r]) nextMessages[r].subject = globalSubject;
      });
      setPersonalizedMessages(nextMessages);
  };

  const handleSend = async () => {
    const messagesToSend = recipients.map(email => ({
        to: email,
        subject: personalizedMessages[email]?.subject || '',
        text: personalizedMessages[email]?.text || '',
    })).filter(m => m.subject && m.text); // Only send if both are filled

    if (messagesToSend.length === 0) {
      setErrorStatus("No messages to send. Please fill out subjects and texts.");
      return;
    }
    
    setErrorStatus(null);
    setResults(null);
    setLoading(true);

    try {
      const response = await fetch('/api/send-personalized', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          smtp: { ...smtp, port: parseInt(smtp.port, 10), secure: smtp.port === '465' },
          messages: messagesToSend
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send emails");
      }

      setResults(data.results);
      addCampaign({
        type: 'Personalized',
        successful: data.results.successful,
        failed: data.results.failed
      });
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border border-zinc-200 px-3.5 py-2.5 rounded-lg text-sm text-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all bg-white placeholder:text-zinc-400 shadow-sm";

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden min-h-0">
        
        {/* Settings Column */}
        <div className={`flex flex-col bg-white border border-zinc-200 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.03)] overflow-hidden h-full ${step === 1 ? 'w-full lg:w-2/3' : 'w-full lg:w-1/3 shrink-0'}`}>
          <div className="p-5 border-b border-zinc-100 flex items-center justify-between shrink-0 bg-white">
            <h2 className="font-semibold text-zinc-900 flex items-center gap-2">
              <Server className="w-4 h-4 text-zinc-400" />
              Settings
            </h2>
            <button 
                onClick={() => setStep(1)}
                className={`text-[10px] font-bold uppercase tracking-widest ${step === 2 ? 'text-blue-600 hover:underline' : 'text-zinc-400'}`}
            >
                Edit Configuration
            </button>
          </div>
          
          <div className="p-6 md:p-8 space-y-8 overflow-y-auto flex-1 custom-scrollbar">
            <SmtpSettingsPanel smtp={smtp} updateSmtp={updateSmtp} />

            <div className="w-full h-px bg-zinc-100"></div>

            <div className="flex-1 flex flex-col">
              <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                Recipients List
              </label>
              <textarea
                value={recipientsInput}
                onChange={(e) => setRecipientsInput(e.target.value)}
                disabled={step === 2}
                placeholder="john@example.com&#10;jane@example.com"
                className="w-full min-h-[150px] flex-1 border border-zinc-200 px-4 py-3 rounded-lg text-sm font-mono text-zinc-600 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 bg-[#FAFAFA] focus:bg-white resize-none whitespace-pre custom-scrollbar disabled:opacity-50 transition-all shadow-inner"
              />
              {step === 1 && (
                  <button 
                      onClick={handleNextStep}
                      className="mt-6 w-full bg-zinc-900 hover:bg-black text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 shadow-md transition-all text-sm"
                  >
                      Continue to Edit Messages <ArrowRight className="w-4 h-4" />
                  </button>
              )}
            </div>
          </div>
        </div>

        {/* Personalized Editors Column (Only Step 2) */}
        {step === 2 && (
            <div className="flex-[2] flex flex-col gap-6 overflow-hidden h-full">
            <div className="bg-white border border-zinc-200 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.03)] flex-1 flex flex-col overflow-hidden">
                <div className="p-5 border-b border-zinc-100 bg-white flex justify-between items-center shrink-0">
                <span className="text-[11px] font-bold text-zinc-900 uppercase tracking-widest flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-zinc-400" /> Individual Messages
                </span>
                <span className="text-[10px] bg-zinc-100 text-zinc-700 px-2.5 py-1 rounded border border-zinc-200 font-bold uppercase tracking-wider">
                    {recipients.length} Pending
                </span>
                </div>
                
                <div className="p-5 border-b border-zinc-100 flex flex-col gap-4 bg-white z-10 shadow-sm relative">
                   <div className="flex items-center gap-3">
                     <input
                          value={globalSubject}
                          onChange={(e) => setGlobalSubject(e.target.value)}
                          placeholder="Global Subject (optional)..."
                          className={inputClass}
                     />
                     <button onClick={applyGlobalSubject} className="text-xs font-bold bg-white border border-zinc-200 px-4 py-2.5 rounded-lg hover:bg-zinc-50 shadow-sm text-zinc-700 whitespace-nowrap">
                         Apply to All
                     </button>
                   </div>
                   
                   {templates.length > 0 && (
                     <div className="flex items-center gap-3 pt-4 border-t border-zinc-100">
                        <BookTemplate className="w-4 h-4 text-zinc-400 shrink-0" />
                        <select 
                          onChange={applyTemplateToAll}
                          defaultValue=""
                          className="flex-1 border border-zinc-200 px-3.5 py-2.5 rounded-lg text-sm text-zinc-700 outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all bg-white shadow-sm cursor-pointer"
                        >
                          <option value="" disabled>Apply a saved template to all recipients...</option>
                          {templates.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                     </div>
                   )}
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar bg-[#FAFAFA]">
                    {recipients.map((email, idx) => (
                        <div key={idx} className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-1 h-full bg-zinc-200 group-hover:bg-blue-500 transition-colors"></div>
                            <div className="font-mono text-sm font-bold text-zinc-700 pb-1">
                                {email}
                            </div>
                            <input
                                value={personalizedMessages[email]?.subject || ''}
                                onChange={(e) => updateMessage(email, 'subject', e.target.value)}
                                placeholder="Subject line"
                                className={inputClass}
                            />
                            <textarea
                                value={personalizedMessages[email]?.text || ''}
                                onChange={(e) => updateMessage(email, 'text', e.target.value)}
                                placeholder={`Write a personalized message for ${email}...`}
                                className="w-full min-h-[120px] border border-zinc-200 px-3.5 py-3 rounded-lg text-sm text-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all bg-white placeholder:text-zinc-400 shadow-sm resize-y"
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* Results Area if present */}
            {results && (
                <div className="bg-white border border-zinc-200 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.03)] flex flex-col overflow-hidden max-h-[300px] shrink-0">
                <div className="p-4 border-b border-zinc-100 bg-[#FAFAFA] shrink-0">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Delivery Results</span>
                </div>
                <div className="overflow-y-auto p-5 flex gap-5 custom-scrollbar">
                    <div className="flex-1 bg-white border border-emerald-200 rounded-xl p-4 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                    <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1.5 mb-3 uppercase tracking-widest">
                        <CheckCircle2 className="w-4 h-4" /> Success ({results.successful.length})
                    </span>
                    <div className="text-[10px] font-mono text-zinc-600 space-y-1.5">
                        {results.successful.map((e,i) => <div key={i}>{e}</div>)}
                    </div>
                    </div>
                    <div className="flex-1 bg-white border border-red-200 rounded-xl p-4 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                    <span className="text-[11px] font-bold text-red-600 flex items-center gap-1.5 mb-3 uppercase tracking-widest">
                        <AlertCircle className="w-4 h-4" /> Failed ({results.failed.length})
                    </span>
                    <div className="text-[10px] text-zinc-600 space-y-2">
                        {results.failed.map((f,i) => (
                            <div key={i} className="bg-zinc-50 border border-zinc-100 p-2 rounded">
                            <span className="font-mono font-bold text-zinc-900">{f.email}</span><br/>
                            <span className="text-[9px] opacity-80 text-red-600 mt-1 block">{f.error}</span>
                            </div>
                        ))}
                    </div>
                    </div>
                </div>
                </div>
            )}
            </div>
        )}
      </div>

      {/* Bottom Command Bar */}
      <footer className="mt-6 bg-white border border-zinc-200 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.03)] p-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          {errorStatus && (
            <div className="text-red-500 text-xs font-semibold flex items-center gap-1.5 max-w-lg bg-red-50 border border-red-100 px-3 py-1.5 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" /> <span className="truncate">{errorStatus}</span>
            </div>
          )}
          {!errorStatus && (
            <div className="text-xs text-zinc-500 hidden sm:flex items-center gap-6 px-2">
              <div className="flex items-center gap-1.5"><span className="font-bold text-zinc-900 uppercase tracking-widest text-[10px]">Sender:</span> {smtp.user || "Pending"}</div>
              <div className="w-1 h-1 rounded-full bg-zinc-300"></div>
              <div className="flex items-center gap-1.5"><span className="font-bold text-zinc-900 uppercase tracking-widest text-[10px]">Protocol:</span> SMTP SSL/TLS</div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleSend}
            disabled={step === 1 || loading || !smtp.user || !smtp.pass || recipients.length === 0}
            className="px-8 py-3 bg-zinc-900 hover:bg-black text-white rounded-lg text-sm font-bold shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Executing Batch...
              </>
            ) : (
              <>Execute Batch Send ({Math.min(recipients.length, 500)})</>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}
