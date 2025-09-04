import { 
  users, creators, socialAccounts, campaigns, applications, campaignTasks, payments, otpCodes,
  type User, type Creator, type SocialAccount, type Campaign, type Application, 
  type CampaignTask, type Payment, type OtpCode,
  type InsertUser, type InsertCreator, type InsertSocialAccount, 
  type InsertCampaign, type InsertApplication, type InsertPayment, type InsertOtpCode
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, gte, lte, ilike, or, inArray, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Creator operations
  getCreator(id: string): Promise<Creator | undefined>;
  getCreatorByUserId(userId: string): Promise<Creator | undefined>;
  createCreator(creator: InsertCreator & { userId: string }): Promise<Creator>;
  updateCreator(id: string, updates: Partial<Creator>): Promise<Creator | undefined>;
  
  // Social account operations
  getSocialAccountsByCreator(creatorId: string): Promise<SocialAccount[]>;
  createSocialAccount(account: InsertSocialAccount & { creatorId: string }): Promise<SocialAccount>;
  updateSocialAccount(id: string, updates: Partial<SocialAccount>): Promise<SocialAccount | undefined>;
  
  // Campaign operations
  getCampaigns(filters?: {
    category?: string;
    platforms?: string[];
    budgetMin?: number;
    budgetMax?: number;
    status?: string;
  }): Promise<Campaign[]>;
  getCampaign(id: string): Promise<Campaign | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  
  // Application operations
  getApplicationsByCreator(creatorId: string): Promise<Application[]>;
  getApplication(id: string): Promise<Application | undefined>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: string, updates: Partial<Application>): Promise<Application | undefined>;
  
  // Payment operations
  getPaymentsByCreator(creatorId: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, updates: Partial<Payment>): Promise<Payment | undefined>;
  
  // OTP operations
  createOtpCode(otp: InsertOtpCode): Promise<OtpCode>;
  getValidOtpCode(phoneNumber: string, code: string): Promise<OtpCode | undefined>;
  markOtpAsVerified(id: string): Promise<void>;
  incrementOtpAttempts(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phoneNumber, phoneNumber));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getCreator(id: string): Promise<Creator | undefined> {
    const [creator] = await db.select().from(creators).where(eq(creators.id, id));
    return creator || undefined;
  }

  async getCreatorByUserId(userId: string): Promise<Creator | undefined> {
    const [creator] = await db.select().from(creators).where(eq(creators.userId, userId));
    return creator || undefined;
  }

  async createCreator(creator: InsertCreator & { userId: string }): Promise<Creator> {
    const [newCreator] = await db.insert(creators).values(creator).returning();
    return newCreator;
  }

  async updateCreator(id: string, updates: Partial<Creator>): Promise<Creator | undefined> {
    const [updated] = await db.update(creators)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(creators.id, id))
      .returning();
    return updated || undefined;
  }

  async getSocialAccountsByCreator(creatorId: string): Promise<SocialAccount[]> {
    return await db.select().from(socialAccounts).where(eq(socialAccounts.creatorId, creatorId));
  }

  async createSocialAccount(account: InsertSocialAccount & { creatorId: string }): Promise<SocialAccount> {
    const [newAccount] = await db.insert(socialAccounts).values(account).returning();
    return newAccount;
  }

  async updateSocialAccount(id: string, updates: Partial<SocialAccount>): Promise<SocialAccount | undefined> {
    const [updated] = await db.update(socialAccounts)
      .set(updates)
      .where(eq(socialAccounts.id, id))
      .returning();
    return updated || undefined;
  }

  async getCampaigns(filters?: {
    category?: string;
    platforms?: string[];
    budgetMin?: number;
    budgetMax?: number;
    status?: string;
  }): Promise<Campaign[]> {
    const conditions = [];
    
    // Default to active campaigns
    conditions.push(eq(campaigns.status, filters?.status || 'active'));
    
    if (filters?.category) {
      conditions.push(eq(campaigns.category, filters.category));
    }
    
    if (filters?.budgetMin) {
      conditions.push(gte(campaigns.budgetMin, filters.budgetMin.toString()));
    }
    
    if (filters?.budgetMax) {
      conditions.push(lte(campaigns.budgetMax, filters.budgetMax.toString()));
    }

    return await db.select().from(campaigns)
      .where(and(...conditions))
      .orderBy(desc(campaigns.createdAt));
  }

  async getCampaign(id: string): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    return campaign || undefined;
  }

  async createCampaign(campaign: InsertCampaign): Promise<Campaign> {
    const [newCampaign] = await db.insert(campaigns).values(campaign).returning();
    return newCampaign;
  }

  async getApplicationsByCreator(creatorId: string): Promise<Application[]> {
    return await db.select().from(applications)
      .where(eq(applications.creatorId, creatorId))
      .orderBy(desc(applications.createdAt));
  }

  async getApplication(id: string): Promise<Application | undefined> {
    const [application] = await db.select().from(applications).where(eq(applications.id, id));
    return application || undefined;
  }

  async createApplication(application: InsertApplication): Promise<Application> {
    const [newApplication] = await db.insert(applications).values(application).returning();
    return newApplication;
  }

  async updateApplication(id: string, updates: Partial<Application>): Promise<Application | undefined> {
    const [updated] = await db.update(applications)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(applications.id, id))
      .returning();
    return updated || undefined;
  }

  async getPaymentsByCreator(creatorId: string): Promise<Payment[]> {
    return await db.select().from(payments)
      .where(eq(payments.creatorId, creatorId))
      .orderBy(desc(payments.createdAt));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }

  async updatePayment(id: string, updates: Partial<Payment>): Promise<Payment | undefined> {
    const [updated] = await db.update(payments)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(payments.id, id))
      .returning();
    return updated || undefined;
  }

  async createOtpCode(otp: InsertOtpCode): Promise<OtpCode> {
    const [newOtp] = await db.insert(otpCodes).values(otp).returning();
    return newOtp;
  }

  async getValidOtpCode(phoneNumber: string, code: string): Promise<OtpCode | undefined> {
    const [otp] = await db.select().from(otpCodes)
      .where(and(
        eq(otpCodes.phoneNumber, phoneNumber),
        eq(otpCodes.code, code),
        eq(otpCodes.verified, false),
        gte(otpCodes.expiresAt, new Date())
      ))
      .orderBy(desc(otpCodes.createdAt));
    return otp || undefined;
  }

  async markOtpAsVerified(id: string): Promise<void> {
    await db.update(otpCodes)
      .set({ verified: true })
      .where(eq(otpCodes.id, id));
  }

  async incrementOtpAttempts(id: string): Promise<void> {
    await db.update(otpCodes)
      .set({ attempts: sql`attempts + 1` })
      .where(eq(otpCodes.id, id));
  }
}

export const storage = new DatabaseStorage();
