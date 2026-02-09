import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import {
  users, papers,
  type User, type InsertUser,
  type Paper, type InsertPaper
} from "@shared/schema";
import { authStorage } from "./replit_integrations/auth/storage"; // Reuse auth storage for user ops

export interface IStorage {
  // User operations (extending auth storage effectively)
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserCredits(userId: number, credits: number): Promise<User>;

  // Paper operations
  createPaper(paper: InsertPaper): Promise<Paper>;
  getPaper(id: number): Promise<Paper | undefined>;
  listPapers(userId: number): Promise<Paper[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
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
}

export const storage = new DatabaseStorage();
