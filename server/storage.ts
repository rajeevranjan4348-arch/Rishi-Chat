import { db } from "./db";
import {
  conversations, messages, documents, memories, reminders, knowledge,
  type InsertConversation, type InsertMessage, type InsertDocument,
  type InsertMemory, type InsertReminder, type InsertKnowledge,
} from "@shared/schema";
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
  getAllMemories(): Promise<(typeof memories.$inferSelect)[]>;
  upsertMemory(mem: InsertMemory): Promise<typeof memories.$inferSelect>;
  deleteMemory(id: number): Promise<void>;
  getAllReminders(): Promise<(typeof reminders.$inferSelect)[]>;
  createReminder(rem: InsertReminder): Promise<typeof reminders.$inferSelect>;
  toggleReminder(id: number, done: boolean): Promise<void>;
  deleteReminder(id: number): Promise<void>;
  getAllKnowledge(): Promise<(typeof knowledge.$inferSelect)[]>;
  addKnowledge(item: InsertKnowledge): Promise<typeof knowledge.$inferSelect>;
  deleteKnowledge(id: number): Promise<void>;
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

  async getAllMemories() {
    return db.select().from(memories).orderBy(desc(memories.updatedAt));
  }

  async upsertMemory(mem: InsertMemory) {
    const [existing] = await db.select().from(memories).where(eq(memories.key, mem.key));
    if (existing) {
      const [updated] = await db.update(memories)
        .set({ value: mem.value, category: mem.category, updatedAt: new Date() })
        .where(eq(memories.key, mem.key))
        .returning();
      return updated;
    }
    const [created] = await db.insert(memories).values(mem).returning();
    return created;
  }

  async deleteMemory(id: number) {
    await db.delete(memories).where(eq(memories.id, id));
  }

  async getAllReminders() {
    return db.select().from(reminders).orderBy(desc(reminders.createdAt));
  }

  async createReminder(rem: InsertReminder) {
    const [reminder] = await db.insert(reminders).values(rem).returning();
    return reminder;
  }

  async toggleReminder(id: number, done: boolean) {
    await db.update(reminders).set({ done }).where(eq(reminders.id, id));
  }

  async deleteReminder(id: number) {
    await db.delete(reminders).where(eq(reminders.id, id));
  }

  async getAllKnowledge() {
    return db.select().from(knowledge).orderBy(desc(knowledge.createdAt));
  }

  async addKnowledge(item: InsertKnowledge) {
    const [created] = await db.insert(knowledge).values(item).returning();
    return created;
  }

  async deleteKnowledge(id: number) {
    await db.delete(knowledge).where(eq(knowledge.id, id));
  }
}

export const storage = new DatabaseStorage();
