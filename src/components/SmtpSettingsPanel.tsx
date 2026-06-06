import { Server } from "lucide-react";
import { SmtpConfig } from "../hooks/useSmtpConfig";

export default function SmtpSettingsPanel({ smtp, updateSmtp }: { smtp: SmtpConfig, updateSmtp: (u: Partial<SmtpConfig>) => void }) {
  const handleSmtpChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    updateSmtp({ [e.target.name]: e.target.value });
  };

  const isGmail = smtp.provider === "gmail";

  const inputClass = "w-full border border-zinc-200 px-3.5 py-2.5 rounded-lg text-sm text-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all bg-white placeholder:text-zinc-400 shadow-sm";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1">
            SMTP Configuration
        </label>
        <select 
            name="provider" 
            value={smtp.provider} 
            onChange={handleSmtpChange}
            className="text-xs font-medium border border-zinc-200 rounded-md px-2 py-1.5 bg-white text-zinc-700 outline-none focus:ring-2 focus:ring-zinc-900/10 cursor-pointer"
        >
            <option value="gmail">Google Gmail</option>
            <option value="custom">Custom SMTP Server</option>
        </select>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">SMTP Host</label>
          <input
            name="host"
            value={smtp.host}
            onChange={handleSmtpChange}
            placeholder={isGmail ? "smtp.gmail.com" : "smtp.server.com"}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Port</label>
          <input
            name="port"
            value={smtp.port}
            onChange={handleSmtpChange}
            placeholder="465"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Email Account</label>
          <input
            name="user"
            type="email"
            value={smtp.user}
            onChange={handleSmtpChange}
            placeholder="hello@domain.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
            {isGmail ? "App Password" : "Email Password"}
          </label>
          <input
            name="pass"
            type="password"
            value={smtp.pass}
            onChange={handleSmtpChange}
            placeholder={isGmail ? "Required for Gmail" : "••••••••"}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Sender Name (Optional)</label>
          <input
            name="fromName"
            value={smtp.fromName}
            onChange={handleSmtpChange}
            placeholder="e.g. MassSend Beta"
            className={inputClass}
          />
        </div>
      </div>
      {isGmail && (
        <p className="text-[10px] font-medium text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200/60 leading-relaxed shadow-sm">
            * <strong>Note:</strong> For Gmail, you must generate an "App Password" from your Google Account settings (requires 2FA). Your primary account password will not authorize properly.
        </p>
      )}
      {!isGmail && (
        <p className="text-[10px] font-medium text-[#09090B] bg-zinc-100 p-2.5 rounded-lg border border-zinc-200 leading-relaxed shadow-sm">
            * <strong>Custom Server:</strong> Enter credentials explicitly provided by your hosting provider or IT administrator.
        </p>
      )}
    </div>
  );
}
