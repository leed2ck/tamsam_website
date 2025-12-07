import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPreregistrationSchema } from "@shared/schema";
import { z } from "zod";
import crypto from "crypto";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
  console.warn("WARNING: ADMIN_PASSWORD environment variable is not set. Admin dashboard is disabled.");
}

const adminSessions = new Map<string, { expiresAt: Date }>();

function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function validateSession(token: string): boolean {
  const session = adminSessions.get(token);
  if (!session) return false;
  if (session.expiresAt < new Date()) {
    adminSessions.delete(token);
    return false;
  }
  return true;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/quiz/:subject", async (req, res) => {
    try {
      const { subject } = req.params;
      const count = parseInt(req.query.count as string) || 5;
      
      const problems = await storage.getProblems(subject, count);
      
      if (problems.length === 0) {
        return res.status(404).json({ error: "No problems found for this subject" });
      }
      
      res.json(problems);
    } catch (error) {
      console.error("Error fetching quiz problems:", error);
      res.status(500).json({ error: "Failed to fetch problems" });
    }
  });

  app.post("/api/preregister", async (req, res) => {
    try {
      const data = insertPreregistrationSchema.parse(req.body);
      
      const existing = await storage.getPreregistrationByEmail(data.email);
      if (existing) {
        return res.status(409).json({ error: "Email already registered" });
      }
      
      const preregistration = await storage.createPreregistration(data);
      res.status(201).json(preregistration);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid email format" });
      }
      console.error("Error creating preregistration:", error);
      res.status(500).json({ error: "Failed to create preregistration" });
    }
  });

  app.post("/api/admin/login", (req, res) => {
    if (!ADMIN_PASSWORD) {
      return res.status(503).json({ error: "Admin access is not configured" });
    }
    
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
      const token = generateSessionToken();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      adminSessions.set(token, { expiresAt });
      res.json({ success: true, token });
    } else {
      res.status(401).json({ error: "Invalid password" });
    }
  });

  app.get("/api/admin/preregistrations", async (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace("Bearer ", "");
    if (!token || !validateSession(token)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const preregistrations = await storage.getAllPreregistrations();
      res.json(preregistrations);
    } catch (error) {
      console.error("Error fetching preregistrations:", error);
      res.status(500).json({ error: "Failed to fetch preregistrations" });
    }
  });

  app.get("/api/admin/preregistrations/csv", async (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace("Bearer ", "");
    if (!token || !validateSession(token)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const preregistrations = await storage.getAllPreregistrations();
      const csvHeader = "ID,Email,Created At\n";
      const csvRows = preregistrations.map(p => 
        `${p.id},${p.email},${p.createdAt ? new Date(p.createdAt).toISOString() : ""}`
      ).join("\n");
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=preregistrations.csv");
      res.send(csvHeader + csvRows);
    } catch (error) {
      console.error("Error exporting preregistrations:", error);
      res.status(500).json({ error: "Failed to export preregistrations" });
    }
  });

  return httpServer;
}
