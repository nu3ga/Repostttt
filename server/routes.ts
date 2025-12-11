import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateCompleteQuestion } from "./gemini";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/generate-question", async (req, res) => {
    try {
      const { topic, roundNumber } = req.body;
      
      if (!topic || typeof roundNumber !== 'number') {
        return res.status(400).json({ error: "Missing topic or roundNumber" });
      }
      
      const question = await generateCompleteQuestion(roundNumber, topic);
      
      return res.json({ question });
    } catch (error) {
      console.error("Error generating question:", error);
      return res.status(500).json({ error: "Failed to generate question" });
    }
  });

  return httpServer;
}
