import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import {
  users, papers,
  type User, type InsertUser,
  type Paper, type InsertPaper
} from "@shared/schema";
import { authStorage } from "./replit_integrations/auth/storage";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserCredits(userId: number, credits: number): Promise<User>;
  
  // New: Find user by Replit Auth sub (string id)
  getUserByAuthId(authId: string): Promise<User | undefined>;

  createPaper(paper: InsertPaper): Promise<Paper>;
  getPaper(id: number): Promise<Paper | undefined>;
  listPapers(userId: number): Promise<Paper[]>;
  updatePaper(id: number, updates: Partial<InsertPaper>): Promise<Paper>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByAuthId(authId: string): Promise<User | undefined> {
    // This assumes username or email link, for MVP we'll use username as the bridge
    const [user] = await db.select().from(users).where(eq(users.username, authId));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserCredits(userId: number, credits: number): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ credits })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async createPaper(paper: InsertPaper): Promise<Paper> {
    const [newPaper] = await db.insert(papers).values(paper).returning();
    return newPaper;
  }

  async getPaper(id: number): Promise<Paper | undefined> {
    const [paper] = await db.select().from(papers).where(eq(papers.id, id));
    return paper;
  }

  async listPapers(userId: number): Promise<Paper[]> {
    return await db
      .select()
      .from(papers)
      .where(eq(papers.userId, userId))
      .orderBy(desc(papers.createdAt));
  }

  async updatePaper(id: number, updates: Partial<InsertPaper>): Promise<Paper> {
    const [updated] = await db
      .update(papers)
      .set(updates)
      .where(eq(papers.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
