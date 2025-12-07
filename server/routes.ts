import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPreregistrationSchema } from "@shared/schema";
import { z } from "zod";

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

  return httpServer;
}
