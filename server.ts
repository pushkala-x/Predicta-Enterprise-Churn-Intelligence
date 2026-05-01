import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// --- Types ---
interface Customer {
  id: string;
  name: string;
  tenure: number;
  monthlyUsage: number;
  supportTickets: number;
  billingAmount: number;
  lastLoginDaysAgo: number;
  plan: "Basic" | "Pro" | "Enterprise";
  churnProb: number;
  riskSegment: "Low" | "Medium" | "High";
  factors: string[];
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  app.use(express.json());

  // --- Helper: Simulate Scoring Logic ---
  const calculateChurnRisk = (c: Partial<Customer>) => {
    let score = 0;
    if ((c.lastLoginDaysAgo || 0) > 15) score += 0.4;
    if ((c.supportTickets || 0) > 3) score += 0.3;
    if (c.plan === "Basic") score += 0.1;
    if ((c.tenure || 0) < 6) score += 0.2;
    
    const prob = Math.min(score + Math.random() * 0.1, 1);
    const segment = prob > 0.6 ? "High" : prob > 0.3 ? "Medium" : "Low";
    
    const factors = [];
    if ((c.lastLoginDaysAgo || 0) > 15) factors.push("Low Activity");
    if ((c.supportTickets || 0) > 3) factors.push("High Support Volume");
    if ((c.billingAmount || 0) > 200) factors.push("High Price Sensitivity");

    return { prob, segment, factors };
  };

  // --- API Routes ---
  
  app.get("/api/customers", (req, res) => {
    const names = ["Alex Rivers", "Jordan Smith", "Casey Chen", "Morgan Dale", "Taylor Quinn", "Riley West", "Dakota Moss", "Skyler Hart", "Reese Bell", "Peyton Gray"];
    const customers: Customer[] = Array.from({ length: 20 }).map((_, i) => {
      const base: Partial<Customer> = {
        id: `CUST-${1000 + i}`,
        name: names[i % names.length] + " " + (i > 9 ? "II" : ""),
        tenure: Math.floor(Math.random() * 48) + 1,
        monthlyUsage: Math.floor(Math.random() * 500) + 50,
        supportTickets: Math.floor(Math.random() * 8),
        billingAmount: Math.floor(Math.random() * 300) + 20,
        lastLoginDaysAgo: Math.floor(Math.random() * 30),
        plan: ["Basic", "Pro", "Enterprise"][Math.floor(Math.random() * 3)] as any,
      };
      const risk = calculateChurnRisk(base);
      return { ...base, ...risk } as Customer;
    });
    res.json(customers);
  });

  // --- Vite / Production Serving ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Predicta API running at http://localhost:${PORT}`);
  });
}

startServer();
