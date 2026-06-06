import { useState } from "react";
import BulkEmailSender from "./components/BulkEmailSender";
import PersonalizedSender from "./components/PersonalizedSender";
import CampaignDashboard from "./components/CampaignDashboard";
import TemplateManager from "./components/TemplateManager";
import { useSmtpConfig } from "./hooks/useSmtpConfig";
import { LayoutDashboard, Send, Users, BookTemplate, Activity } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "bulk" | "personalized" | "templates">("dashboard");
  const { smtp, updateSmtp } = useSmtpConfig();

  const tabTitles = {
    dashboard: "Dashboard Reports",
    bulk: "Bulk Campaigns",
    personalized: "Personalized Sender",
    templates: "Message Templates"
  };

  return (
    <div className="h-screen bg-[#FAFAFA] flex font-sans overflow-hidden text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Sidebar (Full Height) */}
      <aside className="w-64 bg-[#09090B] border-r border-[#18181A] flex flex-col shrink-0 text-slate-400 z-20">
         {/* App Brand */}
         <div className="h-16 flex items-center px-6 border-b border-[#18181A] bg-[#09090B]">
           <div className="bg-white w-7 h-7 rounded flex items-center justify-center text-black font-bold shadow-md mr-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13"></path><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
           </div>
           <span className="font-bold text-lg tracking-tight text-white">Mass<span className="text-zinc-500 font-medium">Send</span></span>
         </div>
         
         {/* Nav Items */}
         <nav className="p-4 flex flex-col gap-1.5 flex-1 mt-2">
            <div className="text-[10px] uppercase font-bold tracking-[0.2em] mb-2 text-zinc-500 px-3">Overview</div>
            
            <button 
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 w-full text-left font-medium text-sm ${activeTab === 'dashboard' ? 'bg-[#18181A] text-white shadow-sm' : 'hover:bg-[#18181A]/50 hover:text-zinc-300'}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            
            <div className="text-[10px] uppercase font-bold tracking-[0.2em] mb-2 mt-4 text-zinc-500 px-3">Campaigns</div>
            
            <button 
              onClick={() => setActiveTab("bulk")}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 w-full text-left font-medium text-sm ${activeTab === 'bulk' ? 'bg-[#18181A] text-white shadow-sm' : 'hover:bg-[#18181A]/50 hover:text-zinc-300'}`}
            >
              <Send className="w-4 h-4" />
              Standard Bulk
            </button>
            
            <button 
              onClick={() => setActiveTab("personalized")}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 w-full text-left font-medium text-sm ${activeTab === 'personalized' ? 'bg-[#18181A] text-white shadow-sm' : 'hover:bg-[#18181A]/50 hover:text-zinc-300'}`}
            >
              <Users className="w-4 h-4" />
              Personalized
            </button>

            <button 
              onClick={() => setActiveTab("templates")}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 w-full text-left font-medium text-sm ${activeTab === 'templates' ? 'bg-[#18181A] text-white shadow-sm' : 'hover:bg-[#18181A]/50 hover:text-zinc-300'}`}
            >
              <BookTemplate className="w-4 h-4" />
              Templates
            </button>

            <div className="mt-auto bg-[#131315] border border-[#27272A] rounded-lg p-4 shadow-inner">
              <div className="text-[10px] text-zinc-500 uppercase font-bold mb-2 tracking-widest flex items-center gap-1.5"><Activity className="w-3 h-3"/> Limits</div>
              <div className="flex justify-between text-xs mb-2 font-mono">
                <span className="text-zinc-400">Max Batch</span>
                <span className="text-emerald-400 font-bold">1000</span>
              </div>
              <div className="w-full h-1 bg-[#27272A] rounded-full overflow-hidden">
                <div className="w-full h-full bg-emerald-500/80"></div>
              </div>
            </div>
         </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#FAFAFA]">
         {/* Top Header */}
         <header className="bg-white/80 backdrop-blur-md border-b border-zinc-200 h-16 flex items-center justify-between px-8 shrink-0 z-10 sticky top-0">
            <h1 className="text-base font-semibold text-zinc-800">{tabTitles[activeTab]}</h1>
            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded border border-emerald-200/50">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                <span className="text-[10px] font-bold uppercase tracking-wider">System Online</span>
            </div>
         </header>
         {/* Page Content */}
         <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="w-full max-w-[1200px] mx-auto h-full flex flex-col">
              {activeTab === "dashboard" && <CampaignDashboard />}
              {activeTab === "bulk" && <BulkEmailSender smtp={smtp} updateSmtp={updateSmtp} />}
              {activeTab === "personalized" && <PersonalizedSender smtp={smtp} updateSmtp={updateSmtp} />}
              {activeTab === "templates" && <TemplateManager />}
            </div>
         </main>
      </div>
    </div>
  );
}
