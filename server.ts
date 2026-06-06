import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  app.post("/api/send-emails", async (req, res) => {
    try {
      const { smtp, message, recipients } = req.body;
      
      if (!smtp || !smtp.host || !smtp.port || !smtp.user || !smtp.pass) {
         res.status(400).json({ error: "Missing or incomplete SMTP configuration." });
         return;
      }
      if (!message || !message.subject || !message.text) {
         res.status(400).json({ error: "Missing message details (subject, text)." });
         return;
      }
      if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
         res.status(400).json({ error: "Missing or empty recipients list." });
         return;
      }

      // Initialize the transporter
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: parseInt(smtp.port, 10),
        secure: smtp.secure || false, // true for 465, false for other ports
        auth: {
          user: smtp.user,
          pass: smtp.pass,
        },
      });

      // Verify connection configuration
      try {
        await transporter.verify();
      } catch (verifyError: any) {
        console.error("SMTP Verification Error:", verifyError);
        res.status(400).json({ error: "SMTP Authentication Failed: " + (verifyError.message || "Check your credentials.") });
        return;
      }

      const results = {
        successful: [] as string[],
        failed: [] as { email: string; error: string }[],
      };

      // Send emails in chunks of 5 to balance speed and rate limits
      const chunkSize = 5;
      for (let i = 0; i < recipients.length; i += chunkSize) {
        const chunk = recipients.slice(i, i + chunkSize);
        
        await Promise.all(chunk.map(async (email) => {
          if (!email.trim() || !email.includes('@')) return;
          try {
            await transporter.sendMail({
              from: `"${smtp.fromName || 'System'}" <${smtp.user}>`,
              to: email.trim(),
              subject: message.subject,
              text: message.text,
            });
            results.successful.push(email.trim());
          } catch (sendErr: any) {
            console.error(`Failed to send to ${email}:`, sendErr);
            results.failed.push({ email: email.trim(), error: sendErr.message || 'Unknown error' });
          }
        }));
      }

      res.json({ message: "Batch completed", results });
    } catch (error: any) {
      console.error("General error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/send-personalized", async (req, res) => {
    try {
      const { smtp, messages } = req.body;
      
      if (!smtp || !smtp.host || !smtp.port || !smtp.user || !smtp.pass) {
         res.status(400).json({ error: "Missing or incomplete SMTP configuration." });
         return;
      }
      if (!messages || !Array.isArray(messages) || messages.length === 0) {
         res.status(400).json({ error: "Missing or empty messages list." });
         return;
      }

      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: parseInt(smtp.port, 10),
        secure: smtp.secure || false,
        auth: {
          user: smtp.user,
          pass: smtp.pass,
        },
      });

      try {
        await transporter.verify();
      } catch (verifyError: any) {
        console.error("SMTP Verification Error:", verifyError);
        res.status(400).json({ error: "SMTP Authentication Failed: " + (verifyError.message || "Check your credentials.") });
        return;
      }

      const results = {
        successful: [] as string[],
        failed: [] as { email: string; error: string }[],
      };

      const chunkSize = 5;
      for (let i = 0; i < messages.length; i += chunkSize) {
        const chunk = messages.slice(i, i + chunkSize);
        
        await Promise.all(chunk.map(async (msg: { to: string; subject: string; text: string }) => {
          if (!msg.to || !msg.to.trim() || !msg.to.includes('@')) return;
          try {
            await transporter.sendMail({
              from: `"${smtp.fromName || 'System'}" <${smtp.user}>`,
              to: msg.to.trim(),
              subject: msg.subject,
              text: msg.text,
            });
            results.successful.push(msg.to.trim());
          } catch (sendErr: any) {
             results.failed.push({ email: msg.to.trim(), error: sendErr.message || 'Unknown error' });
          }
        }));
      }

      res.json({ message: "Personalized batch completed", results });
    } catch (error: any) {
      console.error("General error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
