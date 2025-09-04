import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertCreatorSchema, insertApplicationSchema } from "@shared/schema";
import { z } from "zod";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_key";

// Auth middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = await storage.getUser(decoded.userId);
    if (!req.user) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Auth routes
  app.post("/api/auth/send-otp", async (req, res) => {
    try {
      const { phoneNumber } = z.object({ phoneNumber: z.string() }).parse(req.body);
      
      // Generate 6-digit OTP
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      
      await storage.createOtpCode({
        phoneNumber,
        code,
        expiresAt,
      });
      
      // In production, send OTP via SMS service
      console.log(`OTP for ${phoneNumber}: ${code}`);
      
      res.json({ message: "OTP sent successfully" });
    } catch (error) {
      res.status(400).json({ message: "Failed to send OTP" });
    }
  });

  app.post("/api/auth/verify-otp", async (req, res) => {
    try {
      const { phoneNumber, code } = z.object({
        phoneNumber: z.string(),
        code: z.string()
      }).parse(req.body);
      
      const otpRecord = await storage.getValidOtpCode(phoneNumber, code);
      if (!otpRecord) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
      }
      
      await storage.markOtpAsVerified(otpRecord.id);
      
      // Get or create user
      let user = await storage.getUserByPhone(phoneNumber);
      if (!user) {
        user = await storage.createUser({ phoneNumber });
      }
      
      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
      
      // Check if creator profile exists
      const creator = await storage.getCreatorByUserId(user.id);
      
      res.json({ 
        token, 
        user,
        hasCreatorProfile: !!creator,
        creator
      });
    } catch (error) {
      res.status(400).json({ message: "Failed to verify OTP" });
    }
  });

  // Creator registration
  app.post("/api/creators", authenticateToken, async (req, res) => {
    try {
      const creatorData = insertCreatorSchema.parse(req.body);
      const creator = await storage.createCreator({
        ...creatorData,
        userId: (req as any).user.id
      });
      
      res.json(creator);
    } catch (error) {
      res.status(400).json({ message: "Failed to create creator profile" });
    }
  });

  app.get("/api/creators/me", authenticateToken, async (req, res) => {
    try {
      const creator = await storage.getCreatorByUserId((req as any).user.id);
      if (!creator) {
        return res.status(404).json({ message: "Creator profile not found" });
      }
      
      // Get social accounts
      const socialAccounts = await storage.getSocialAccountsByCreator(creator.id);
      
      res.json({ ...creator, socialAccounts });
    } catch (error) {
      res.status(500).json({ message: "Failed to get creator profile" });
    }
  });

  app.put("/api/creators/me", authenticateToken, async (req, res) => {
    try {
      const creator = await storage.getCreatorByUserId((req as any).user.id);
      if (!creator) {
        return res.status(404).json({ message: "Creator profile not found" });
      }
      
      const updates = insertCreatorSchema.partial().parse(req.body);
      const updatedCreator = await storage.updateCreator(creator.id, updates);
      
      res.json(updatedCreator);
    } catch (error) {
      res.status(400).json({ message: "Failed to update creator profile" });
    }
  });

  // Campaign routes
  app.get("/api/campaigns", authenticateToken, async (req, res) => {
    try {
      const { category, platforms, budgetMin, budgetMax } = req.query;
      
      const filters: any = { status: 'active' };
      if (category) filters.category = category as string;
      if (platforms) filters.platforms = (platforms as string).split(',');
      if (budgetMin) filters.budgetMin = parseInt(budgetMin as string);
      if (budgetMax) filters.budgetMax = parseInt(budgetMax as string);
      
      const campaigns = await storage.getCampaigns(filters);
      res.json(campaigns);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.get("/api/campaigns/:id", authenticateToken, async (req, res) => {
    try {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch campaign" });
    }
  });

  // Application routes
  app.post("/api/applications", authenticateToken, async (req, res) => {
    try {
      const creator = await storage.getCreatorByUserId((req as any).user.id);
      if (!creator) {
        return res.status(404).json({ message: "Creator profile required" });
      }
      
      const applicationData = insertApplicationSchema.parse(req.body);
      const application = await storage.createApplication({
        ...applicationData,
        creatorId: creator.id
      });
      
      res.json(application);
    } catch (error) {
      res.status(400).json({ message: "Failed to create application" });
    }
  });

  app.get("/api/applications", authenticateToken, async (req, res) => {
    try {
      const creator = await storage.getCreatorByUserId((req as any).user.id);
      if (!creator) {
        return res.status(404).json({ message: "Creator profile required" });
      }
      
      const applications = await storage.getApplicationsByCreator(creator.id);
      res.json(applications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  // Payment routes
  app.get("/api/payments", authenticateToken, async (req, res) => {
    try {
      const creator = await storage.getCreatorByUserId((req as any).user.id);
      if (!creator) {
        return res.status(404).json({ message: "Creator profile required" });
      }
      
      const payments = await storage.getPaymentsByCreator(creator.id);
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  // Social account routes
  app.post("/api/social-accounts", authenticateToken, async (req, res) => {
    try {
      const creator = await storage.getCreatorByUserId((req as any).user.id);
      if (!creator) {
        return res.status(404).json({ message: "Creator profile required" });
      }
      
      const accountData = z.object({
        platform: z.enum(["instagram", "youtube", "tiktok"]),
        handle: z.string(),
      }).parse(req.body);
      
      const socialAccount = await storage.createSocialAccount({
        ...accountData,
        creatorId: creator.id
      });
      
      res.json(socialAccount);
    } catch (error) {
      res.status(400).json({ message: "Failed to create social account" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", authenticateToken, async (req, res) => {
    try {
      const creator = await storage.getCreatorByUserId((req as any).user.id);
      if (!creator) {
        return res.status(404).json({ message: "Creator profile required" });
      }
      
      const [applications, payments] = await Promise.all([
        storage.getApplicationsByCreator(creator.id),
        storage.getPaymentsByCreator(creator.id)
      ]);
      
      const activeApplications = applications.filter(app => 
        ['awarded', 'negotiating'].includes(app.status)
      );
      
      const thisMonthPayments = payments.filter(payment => {
        const paymentDate = new Date(payment.createdAt || new Date());
        const now = new Date();
        return paymentDate.getMonth() === now.getMonth() && 
               paymentDate.getFullYear() === now.getFullYear();
      });
      
      const thisMonthEarnings = thisMonthPayments.reduce((sum, payment) => 
        sum + parseFloat(payment.netAmount.toString()), 0
      );
      
      res.json({
        activeCampaigns: activeApplications.length,
        thisMonthEarnings,
        pendingPayments: payments.filter(p => p.status === 'pending').length,
        totalEarnings: payments.reduce((sum, payment) => 
          sum + parseFloat(payment.netAmount.toString()), 0
        )
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
