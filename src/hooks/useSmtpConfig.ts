import { useState, useEffect } from "react";

export interface SmtpConfig {
  provider: "gmail" | "custom";
  host: string;
  port: string;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
}

export function useSmtpConfig() {
  const [smtp, setSmtp] = useState<SmtpConfig>(() => {
    const saved = localStorage.getItem("akshate_smtp_config");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore parsing error
      }
    }
    return {
      provider: "gmail",
      host: "smtp.gmail.com",
      port: "465",
      secure: true,
      user: "",
      pass: "",
      fromName: "",
    };
  });

  useEffect(() => {
    localStorage.setItem("akshate_smtp_config", JSON.stringify(smtp));
  }, [smtp]);

  const updateSmtp = (updates: Partial<SmtpConfig>) => {
    setSmtp(prev => {
        const next = { ...prev, ...updates };
        // Auto-configure based on provider selection
        if (updates.provider === "gmail" && prev.provider !== "gmail") {
            next.host = "smtp.gmail.com";
            next.port = "465";
            next.secure = true;
        } else if (updates.provider === "custom" && prev.provider !== "custom") {
            if (next.host === "smtp.gmail.com") next.host = "smtp.hostinger.com"; // Default for custom context
        }
        return next;
    });
  };

  return { smtp, updateSmtp };
}
