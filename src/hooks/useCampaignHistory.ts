import { useState, useEffect } from 'react';

export interface CampaignResult {
  id: string;
  date: string;
  type: 'Bulk' | 'Personalized';
  successful: string[];
  failed: { email: string; error: string }[];
}

export function useCampaignHistory() {
  const [history, setHistory] = useState<CampaignResult[]>(() => {
    const saved = localStorage.getItem('akshate_campaign_history');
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
    localStorage.setItem('akshate_campaign_history', JSON.stringify(history));
  }, [history]);

  const addCampaign = (campaign: Omit<CampaignResult, 'id' | 'date'>) => {
    const newCampaign: CampaignResult = {
      ...campaign,
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toISOString(),
    };
    setHistory(prev => [newCampaign, ...prev]);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return { history, addCampaign, clearHistory };
}
