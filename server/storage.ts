import { db } from "./db";
import { conversations, messages, documents, type InsertConversation, type InsertMessage, type InsertDocument } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getConversation(id: number): Promise<typeof conversations.$inferSelect | undefined>;
  getAllConversations(): Promise<(typeof conversations.$inferSelect)[]>;
  createConversation(conv: InsertConversation): Promise<typeof conversations.$inferSelect>;
  deleteConversation(id: number): Promise<void>;
  getMessagesByConversation(conversationId: number): Promise<(typeof messages.$inferSelect)[]>;
  createMessage(msg: InsertMessage): Promise<typeof messages.$inferSelect>;
  updateMessageWebSearch(messageId: number, webSources: string[]): Promise<void>;
  getDocumentsByConversation(conversationId: number): Promise<(typeof documents.$inferSelect)[]>;
  createDocument(doc: InsertDocument): Promise<typeof documents.$inferSelect>;
  deleteDocument(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getConversation(id: number) {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation;
  }

  async getAllConversations() {
    return db.select().from(conversations).orderBy(desc(conversations.createdAt));
  }

  async createConversation(conv: InsertConversation) {
    const [conversation] = await db.insert(conversations).values(conv).returning();
    return conversation;
  }

  async deleteConversation(id: number) {
    await db.delete(documents).where(eq(documents.conversationId, id));
    await db.delete(messages).where(eq(messages.conversationId, id));
    await db.delete(conversations).where(eq(conversations.id, id));
  }

  async getMessagesByConversation(conversationId: number) {
    return db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
  }

  async createMessage(msg: InsertMessage) {
    const [message] = await db.insert(messages).values(msg).returning();
    return message;
  }

  async updateMessageWebSearch(messageId: number, webSources: string[]) {
    await db.update(messages).set({ usedWebSearch: true, webSources: JSON.stringify(webSources) }).where(eq(messages.id, messageId));
  }

  async getDocumentsByConversation(conversationId: number) {
    return db.select().from(documents).where(eq(documents.conversationId, conversationId));
  }

  async createDocument(doc: InsertDocument) {
    const [document] = await db.insert(documents).values(doc).returning();
    return document;
  }

  async deleteDocument(id: number) {
    await db.delete(documents).where(eq(documents.id, id));
  }
}

export const storage = new DatabaseStorage();
