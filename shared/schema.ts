import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb, decimal } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phoneNumber: varchar("phone_number", { length: 15 }).notNull().unique(),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const creators = pgTable("creators", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  legalName: text("legal_name"),
  stageName: text("stage_name"),
  bio: text("bio"),
  city: text("city"),
  country: text("country"),
  languages: text("languages").array(),
  niches: text("niches").array(),
  kycStatus: varchar("kyc_status", { enum: ["pending", "verified", "rejected"] }).default("pending"),
  kycDocuments: jsonb("kyc_documents"),
  bankingDetails: jsonb("banking_details"),
  rateCard: jsonb("rate_card"),
  profilePicture: text("profile_picture"),
  portfolioLinks: text("portfolio_links").array(),
  isPublic: boolean("is_public").default(false),
  availability: varchar("availability", { enum: ["available", "busy", "unavailable"] }).default("available"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const socialAccounts = pgTable("social_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").notNull().references(() => creators.id, { onDelete: "cascade" }),
  platform: varchar("platform", { enum: ["instagram", "youtube", "tiktok"] }).notNull(),
  handle: text("handle").notNull(),
  isConnected: boolean("is_connected").default(false),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  followers: integer("followers"),
  metrics: jsonb("metrics"),
  lastSync: timestamp("last_sync"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const campaigns = pgTable("campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  brandName: text("brand_name").notNull(),
  brandLogo: text("brand_logo"),
  category: text("category").notNull(),
  platforms: text("platforms").array().notNull(),
  deliverables: jsonb("deliverables").notNull(),
  budgetMin: decimal("budget_min", { precision: 10, scale: 2 }),
  budgetMax: decimal("budget_max", { precision: 10, scale: 2 }),
  requirements: jsonb("requirements"),
  guidelines: jsonb("guidelines"),
  deadline: timestamp("deadline").notNull(),
  status: varchar("status", { enum: ["draft", "active", "closed", "cancelled"] }).default("active"),
  priority: varchar("priority", { enum: ["low", "medium", "high", "urgent"] }).default("medium"),
  eligibilityRules: jsonb("eligibility_rules"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").notNull().references(() => creators.id, { onDelete: "cascade" }),
  campaignId: varchar("campaign_id").notNull().references(() => campaigns.id, { onDelete: "cascade" }),
  selectedDeliverables: jsonb("selected_deliverables").notNull(),
  proposedPrice: decimal("proposed_price", { precision: 10, scale: 2 }).notNull(),
  pitch: text("pitch"),
  status: varchar("status", { 
    enum: ["submitted", "shortlisted", "negotiating", "awarded", "declined", "withdrawn"] 
  }).default("submitted"),
  negotiationHistory: jsonb("negotiation_history"),
  finalPrice: decimal("final_price", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const campaignTasks = pgTable("campaign_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").notNull().references(() => applications.id, { onDelete: "cascade" }),
  creatorId: varchar("creator_id").notNull().references(() => creators.id, { onDelete: "cascade" }),
  campaignId: varchar("campaign_id").notNull().references(() => campaigns.id, { onDelete: "cascade" }),
  deliverable: jsonb("deliverable").notNull(),
  status: varchar("status", { 
    enum: ["assigned", "in_progress", "draft_submitted", "revision_requested", "approved", "live", "completed"] 
  }).default("assigned"),
  draftContent: jsonb("draft_content"),
  liveLinks: text("live_links").array(),
  feedback: text("feedback"),
  metrics: jsonb("metrics"),
  deadline: timestamp("deadline").notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").notNull().references(() => creators.id, { onDelete: "cascade" }),
  campaignId: varchar("campaign_id").notNull().references(() => campaigns.id, { onDelete: "cascade" }),
  applicationId: varchar("application_id").notNull().references(() => applications.id, { onDelete: "cascade" }),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD"),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).default("0"),
  platformFee: decimal("platform_fee", { precision: 10, scale: 2 }).default("0"),
  netAmount: decimal("net_amount", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status", { 
    enum: ["pending", "approved", "processing", "paid", "failed", "disputed"] 
  }).default("pending"),
  paymentMethod: varchar("payment_method", { enum: ["bank_transfer", "upi", "wise", "paypal"] }),
  transactionId: text("transaction_id"),
  invoiceUrl: text("invoice_url"),
  dueDate: timestamp("due_date"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const otpCodes = pgTable("otp_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phoneNumber: varchar("phone_number", { length: 15 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  verified: boolean("verified").default(false),
  attempts: integer("attempts").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  creator: one(creators, {
    fields: [users.id],
    references: [creators.userId],
  }),
}));

export const creatorsRelations = relations(creators, ({ one, many }) => ({
  user: one(users, {
    fields: [creators.userId],
    references: [users.id],
  }),
  socialAccounts: many(socialAccounts),
  applications: many(applications),
  payments: many(payments),
  tasks: many(campaignTasks),
}));

export const socialAccountsRelations = relations(socialAccounts, ({ one }) => ({
  creator: one(creators, {
    fields: [socialAccounts.creatorId],
    references: [creators.id],
  }),
}));

export const campaignsRelations = relations(campaigns, ({ many }) => ({
  applications: many(applications),
  tasks: many(campaignTasks),
  payments: many(payments),
}));

export const applicationsRelations = relations(applications, ({ one, many }) => ({
  creator: one(creators, {
    fields: [applications.creatorId],
    references: [creators.id],
  }),
  campaign: one(campaigns, {
    fields: [applications.campaignId],
    references: [campaigns.id],
  }),
  tasks: many(campaignTasks),
  payments: many(payments),
}));

export const campaignTasksRelations = relations(campaignTasks, ({ one }) => ({
  creator: one(creators, {
    fields: [campaignTasks.creatorId],
    references: [creators.id],
  }),
  campaign: one(campaigns, {
    fields: [campaignTasks.campaignId],
    references: [campaigns.id],
  }),
  application: one(applications, {
    fields: [campaignTasks.applicationId],
    references: [applications.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  creator: one(creators, {
    fields: [payments.creatorId],
    references: [creators.id],
  }),
  campaign: one(campaigns, {
    fields: [payments.campaignId],
    references: [campaigns.id],
  }),
  application: one(applications, {
    fields: [payments.applicationId],
    references: [applications.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertCreatorSchema = createInsertSchema(creators).omit({ id: true, userId: true, createdAt: true, updatedAt: true });
export const insertSocialAccountSchema = createInsertSchema(socialAccounts).omit({ id: true, creatorId: true, createdAt: true });
export const insertCampaignSchema = createInsertSchema(campaigns).omit({ id: true, createdAt: true, updatedAt: true });
export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOtpCodeSchema = createInsertSchema(otpCodes).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type Creator = typeof creators.$inferSelect;
export type SocialAccount = typeof socialAccounts.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type Application = typeof applications.$inferSelect;
export type CampaignTask = typeof campaignTasks.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type OtpCode = typeof otpCodes.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertCreator = z.infer<typeof insertCreatorSchema>;
export type InsertSocialAccount = z.infer<typeof insertSocialAccountSchema>;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertOtpCode = z.infer<typeof insertOtpCodeSchema>;
