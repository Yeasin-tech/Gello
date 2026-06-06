import React from 'react';
import { useCampaignHistory } from '../hooks/useCampaignHistory';
import { CheckCircle2, AlertCircle, Clock, Trash2, LayoutDashboard } from 'lucide-react';

export default function CampaignDashboard() {
  const { history, clearHistory } = useCampaignHistory();

  return (
    <div className="flex flex-col h-full bg-white border border-zinc-200 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.03)] overflow-hidden">
      <div className="p-5 border-b border-zinc-100 flex items-center justify-between shrink-0">
        <h2 className="font-semibold text-zinc-900 flex items-center gap-2">
          <LayoutDashboard className="w-5 h-5 text-zinc-400" /> Dashboard Reports
        </h2>
        {history.length > 0 && (
          <button 
            onClick={clearHistory}
            className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1.5 font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear History
          </button>
        )}
      </div>

      <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-zinc-400">
            <Clock className="w-12 h-12 mb-4 opacity-20" />
            <p>No campaigns sent yet. Start sending to see reports here.</p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                  <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Total Campaigns</div>
                  <div className="text-4xl font-black text-zinc-900 tracking-tight">{history.length}</div>
               </div>
               <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                  <div className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5"/> Total Successful</div>
                  <div className="text-4xl font-black text-emerald-600 tracking-tight">{history.reduce((acc, curr) => acc + curr.successful.length, 0)}</div>
               </div>
               <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                  <div className="text-[11px] font-bold text-red-600 uppercase tracking-widest mb-2 flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5"/> Total Failed</div>
                   <div className="text-4xl font-black text-red-600 tracking-tight">{history.reduce((acc, curr) => acc + curr.failed.length, 0)}</div>
               </div>
            </div>

            <div className="border border-zinc-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] border-b border-zinc-200">
                  <tr>
                    <th className="px-5 py-3.5 font-bold text-zinc-500 uppercase tracking-widest text-[10px]">Date & Time</th>
                    <th className="px-5 py-3.5 font-bold text-zinc-500 uppercase tracking-widest text-[10px]">Type</th>
                    <th className="px-5 py-3.5 font-bold text-zinc-500 uppercase tracking-widest text-[10px]">Successful</th>
                    <th className="px-5 py-3.5 font-bold text-zinc-500 uppercase tracking-widest text-[10px]">Failed</th>
                    <th className="px-5 py-3.5 font-bold text-zinc-500 uppercase tracking-widest text-[10px]">Total Sent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white">
                  {history.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="px-5 py-4 text-zinc-700 text-xs font-semibold">{new Date(campaign.date).toLocaleString()}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 text-[10px] rounded border font-bold uppercase tracking-wider ${campaign.type === 'Bulk' ? 'bg-blue-50 text-blue-700 border-blue-200/50' : 'bg-purple-50 text-purple-700 border-purple-200/50'}`}>
                          {campaign.type}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-emerald-600 font-bold">{campaign.successful.length}</td>
                      <td className="px-5 py-4 text-red-600 font-bold">{campaign.failed.length}</td>
                      <td className="px-5 py-4 text-zinc-900 font-bold">{campaign.successful.length + campaign.failed.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
