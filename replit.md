# Influencer Campaign Platform

## Overview

This is an integrated influencer marketing platform that connects content creators with brands for campaign opportunities. The application serves as the creator-facing mobile interface that integrates with existing admin and brand management systems. Creators can discover campaigns, apply to opportunities, negotiate terms, manage deliverables, and receive payments through a streamlined mobile experience.

The platform targets influencers across all tiers (nano to celebrity level) and supports managers/agencies with delegated access capabilities. The system handles the complete campaign lifecycle from discovery to payout, with comprehensive KYC, social media integration, and payment processing.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript SPA**: Mobile-first responsive design using React 18 with TypeScript for type safety
- **State Management**: Zustand for authentication state with persistence, React Query for server state and caching
- **Routing**: Wouter for lightweight client-side routing optimized for mobile
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Design System**: Custom CSS variables for theming, mobile-optimized component library

### Backend Architecture
- **Express.js API**: RESTful API server with TypeScript support
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Authentication**: JWT-based authentication with phone number + OTP verification
- **File Processing**: Vite for development bundling and hot reload, ESBuild for production builds

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Design**: 
  - User management (users, creators, social_accounts)
  - Campaign management (campaigns, applications, campaign_tasks)
  - Financial tracking (payments, otpCodes)
  - Relational data integrity with foreign key constraints
- **Database Migrations**: Drizzle Kit for schema management and migrations
- **Connection Pooling**: Neon serverless connection pooling for scalability

### Authentication and Authorization
- **Phone-First Authentication**: OTP-based login/signup with rate limiting and fraud prevention
- **JWT Token Management**: Secure token storage with refresh capabilities
- **Session Management**: Device trust and session persistence
- **KYC Integration**: Document verification workflow for creator onboarding
- **Role-Based Access**: Creator profiles with varying permission levels

## External Dependencies

### Core Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **SMS/OTP Service**: OTP delivery system for phone verification (production implementation needed)

### Payment Processing
- **Banking Integration**: Support for international payment methods (SWIFT, IFSC, etc.)
- **Tax Compliance**: GST/VAT handling and TDS calculations
- **Currency Support**: Multi-currency payment processing

### Social Media Integration
- **OAuth Providers**: Instagram, YouTube, TikTok API integrations
- **Metrics Sync**: Follower counts and engagement data synchronization
- **Content Verification**: Social media account verification and linking

### KYC and Verification
- **Document Verification**: Integration with services like Onfido, HyperVerge, or Sumsub
- **Identity Verification**: PAN/Aadhaar/SSN verification depending on region
- **Address Verification**: Document-based address proof validation

### Development and Monitoring
- **Replit Integration**: Development environment optimization with Replit-specific plugins
- **Error Tracking**: Runtime error overlay for development debugging
- **Build Tools**: Vite for development, ESBuild for production compilation

### UI and Design
- **Font Services**: Google Fonts integration (Inter, DM Sans, Fira Code, Geist Mono)
- **Icon Library**: Lucide React for consistent iconography
- **Animation**: Tailwind CSS animations and transitions
- **Form Handling**: React Hook Form with Zod validation schemas