import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, "database.json");

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/data", (req, res) => {
    try {
      const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to read database" });
    }
  });

  app.post("/api/leads", (req, res) => {
    try {
      const { name, email, phone, preferredContact, message, businessScale, revenueStage } = req.body;
      const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
      const newLead = {
        name,
        email,
        phone,
        preferredContact,
        message,
        businessScale,
        revenueStage,
        timestamp: new Date().toISOString(),
      };
      data.leads.push(newLead);
      fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
      res.json({ success: true, lead: newLead });
    } catch (error) {
      res.status(500).json({ error: "Failed to save lead" });
    }
  });

  app.post("/api/admin/update", (req, res) => {
    try {
      const { newData } = req.body;
      fs.writeFileSync(DB_PATH, JSON.stringify(newData, null, 2));
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update database" });
    }
  });

  app.post("/api/orders", (req, res) => {
    try {
      const { order, userEmail, phone, preferredContact, appliedPromoId } = req.body;
      const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
      
      const newOrder = {
        id: `ORD-${Date.now()}`,
        ...order,
        userEmail: userEmail || "GUEST",
        phone,
        preferredContact,
        status: "Pending",
        timestamp: new Date().toISOString(),
      };

      if (!data.orders) data.orders = [];
      data.orders.push(newOrder);

      // Increment promo code usage
      if (appliedPromoId && data.promoCodes) {
        const promo = data.promoCodes.find((p: any) => p.id === appliedPromoId);
        if (promo) {
          promo.uses = (promo.uses || 0) + 1;
        }
      }

      if (!data.inbound_signals) data.inbound_signals = [];
      data.inbound_signals.push({
        type: "NEW_DEPLOYMENT_REQUEST",
        orderId: newOrder.id,
        timestamp: new Date().toISOString(),
        read: false
      });

      fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
      res.json({ success: true, order: newOrder });
    } catch (error) {
      res.status(500).json({ error: "Failed to save order" });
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
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
