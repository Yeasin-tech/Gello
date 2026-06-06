import React, { useState } from 'react';
import { Send, Server, Users, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { SmtpConfig } from '../hooks/useSmtpConfig';
import SmtpSettingsPanel from './SmtpSettingsPanel';
import { useCampaignHistory } from '../hooks/useCampaignHistory';
import { useTemplates, EmailTemplate } from '../hooks/useTemplates';
import { BookTemplate } from 'lucide-react';

export default function BulkEmailSender({ smtp, updateSmtp }: { smtp: SmtpConfig, updateSmtp: (u: Partial<SmtpConfig>) => void }) {
  const [message, setMessage] = useState({
    subject: '',
    text: '',
  });

  const [recipientsInput, setRecipientsInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { addCampaign } = useCampaignHistory();
  const { templates } = useTemplates();

  const handleTemplateSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const templateId = e.target.value;
    if (!templateId) return;
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setMessage({
        subject: template.subject,
        text: template.text
      });
    }
  };

  const [results, setResults] = useState<{
    successful: string[];
    failed: { email: string; error: string }[];
  } | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setMessage({ ...message, [e.target.name]: e.target.value });
  };

  const cleanRecipients = (raw: string) => {
    // Split by commas, semicolons, or newlines
    const rawList = raw.split(/[\n,;]+/);
    return rawList
      .map((r) => r.trim())
      .filter((r) => r.length > 0 && r.includes('@'));
  };

  const handleSend = async () => {
    const recipients = cleanRecipients(recipientsInput);
    if (!recipients.length) {
      setErrorStatus("Please provide at least one valid recipient email address.");
      return;
    }
    if (recipients.length > 1000) {
      setErrorStatus("Please limit to 1000 recipients per batch to prevent server timeouts.");
      return;
    }
    
    setErrorStatus(null);
    setResults(null);
    setLoading(true);

    try {
      const response = await fetch('/api/send-emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          smtp: { ...smtp, port: parseInt(smtp.port, 10), secure: smtp.port === '465' },
          message,
          recipients
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send emails");
      }

      setResults(data.results);
      addCampaign({
        type: 'Bulk',
        successful: data.results.successful,
        failed: data.results.failed
      });
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setLoading(false);
    }
  };

  const recipientCount = cleanRecipients(recipientsInput).length;

  const inputClass = "w-full border border-zinc-200 px-3.5 py-2.5 rounded-lg text-sm text-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all bg-white placeholder:text-zinc-400 shadow-sm";

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden min-h-0">
        
        {/* Editor Column */}
        <div className="flex-[3] flex flex-col bg-white border border-zinc-200 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.03)] overflow-hidden h-full">
          <div className="p-5 border-b border-zinc-100 flex items-center justify-between shrink-0 bg-white">
            <h2 className="font-semibold text-zinc-900 flex items-center gap-2">
              <Server className="w-4 h-4 text-zinc-400" />
              Campaign Configuration
            </h2>
            <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold hidden sm:block">Step 1: Setup & Content</span>
          </div>
          
          <div className="p-6 md:p-8 space-y-8 overflow-y-auto flex-1 custom-scrollbar">
            {/* SMTP Settings */}
            <SmtpSettingsPanel smtp={smtp} updateSmtp={updateSmtp} />

            <div className="w-full h-px bg-zinc-100"></div>

            {/* Email Content */}
            <div className="flex-1 flex flex-col space-y-5">
              {templates.length > 0 && (
                <div className="flex flex-col">
                  <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <BookTemplate className="w-3.5 h-3.5" /> Insert Template
                  </label>
                  <select 
                    onChange={handleTemplateSelect}
                    defaultValue=""
                    className="w-full border border-zinc-200 px-3.5 py-2.5 rounded-lg text-sm text-zinc-700 outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all bg-white shadow-sm cursor-pointer"
                  >
                    <option value="" disabled>Select a saved template...</option>
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              )}
              
              <div>
                <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Subject Line
                </label>
                <input
                  name="subject"
                  value={message.subject}
                  onChange={handleMessageChange}
                  placeholder="Special Update: New Opportunities"
                  className={inputClass}
                />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                  Message Content
                </label>
                <div className="flex-1 border border-zinc-200 rounded-lg flex flex-col overflow-hidden min-h-[250px] shadow-sm focus-within:ring-4 focus-within:ring-zinc-900/5 focus-within:border-zinc-900 transition-all">
                  <textarea
                    name="text"
                    value={message.text}
                    onChange={handleMessageChange}
                    placeholder="Type your mass message here..."
                    className="w-full flex-1 p-4 text-sm resize-none focus:outline-none bg-white text-zinc-900 placeholder:text-zinc-400"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recipient Column */}
        <div className="flex-[2] flex flex-col gap-6 overflow-hidden h-full">
          <div className="bg-white border border-zinc-200 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.03)] flex-1 flex flex-col overflow-hidden">
            <div className="p-5 border-b border-zinc-100 bg-white flex justify-between items-center shrink-0">
              <span className="text-[11px] font-bold text-zinc-900 uppercase tracking-widest flex items-center gap-2">
                <Users className="w-4 h-4 text-zinc-400" /> Target List
              </span>
              <span className="text-[10px] bg-zinc-100 text-zinc-700 px-2.5 py-1 rounded border border-zinc-200 font-bold uppercase tracking-wider">
                {recipientCount} Ready
              </span>
            </div>
            
            <div className="flex-1 p-6 flex flex-col">
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">
                Recipients (Comma or Newline Separated)
              </label>
              <textarea
                value={recipientsInput}
                onChange={(e) => setRecipientsInput(e.target.value)}
                placeholder="john@example.com&#10;jane@example.com"
                className="w-full flex-1 border border-zinc-200 px-4 py-3 rounded-lg text-sm font-mono text-zinc-600 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 bg-[#FAFAFA] focus:bg-white resize-none whitespace-pre custom-scrollbar transition-all shadow-inner"
              />
            </div>
          </div>

          {/* Results Area if present */}
          {results && (
            <div className="bg-white border border-zinc-200 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.03)] flex-1 flex flex-col overflow-hidden max-h-[300px]">
              <div className="p-4 border-b border-zinc-100 bg-[#FAFAFA] shrink-0">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Delivery Results</span>
              </div>
              <div className="flex-1 overflow-y-auto p-5 flex gap-5 custom-scrollbar">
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
            disabled={loading || !smtp.user || !smtp.pass || !message.subject || !message.text || recipientCount === 0}
            className="px-8 py-3 bg-zinc-900 hover:bg-black text-white rounded-lg text-sm font-bold shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Executing...
              </>
            ) : (
              <>Execute Batch Send</>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}
