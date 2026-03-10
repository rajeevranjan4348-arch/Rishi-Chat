import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Get all conversations
  app.get(api.conversations.list.path, async (req, res) => {
    const conversations = await storage.getAllConversations();
    res.json(conversations);
  });

  // Get single conversation with messages
  app.get(api.conversations.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const conversation = await storage.getConversation(id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    const messages = await storage.getMessagesByConversation(id);
    res.json({ ...conversation, messages });
  });

  // Create new conversation
  app.post(api.conversations.create.path, async (req, res) => {
    try {
      const input = api.conversations.create.input.parse(req.body);
      const conversation = await storage.createConversation(input);
      res.status(201).json(conversation);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete conversation
  app.delete(api.conversations.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteConversation(id);
    res.status(204).send();
  });

  // Send message and get AI response (streaming)
  app.post(api.messages.create.path, async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const { content, mode } = req.body;

      // Save user message
      await storage.createMessage({ conversationId, role: "user", content, mode });

      // Get conversation history for context
      const messages = await storage.getMessagesByConversation(conversationId);
      const conversation = await storage.getConversation(conversationId);
      
      const chatMessages: any[] = [
        { role: "system", content: conversation?.systemPrompt || "You are a highly sophisticated AI assistant." }
      ];

      messages.forEach(m => {
        chatMessages.push({ role: m.role, content: m.content });
      });

      // Set up SSE
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: chatMessages,
        stream: true,
        max_completion_tokens: 8192,
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const deltaContent = chunk.choices[0]?.delta?.content || "";
        if (deltaContent) {
          fullResponse += deltaContent;
          res.write(`data: ${JSON.stringify({ content: deltaContent })}\n\n`);
        }
      }

      // Save assistant message
      await storage.createMessage({ conversationId, role: "assistant", content: fullResponse, mode });

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error sending message:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });

  // Seed data function (can be called once if db is empty)
  const existingConv = await storage.getAllConversations();
  if (existingConv.length === 0) {
    const conv = await storage.createConversation({ 
      title: "Welcome to AI Chat", 
      persona: "Assistant", 
      systemPrompt: "You are a helpful AI assistant." 
    });
    await storage.createMessage({ 
      conversationId: conv.id, 
      role: "assistant", 
      content: "Hello! I am your AI assistant. How can I help you today?", 
      mode: "chat" 
    });
  }

  return httpServer;
}
