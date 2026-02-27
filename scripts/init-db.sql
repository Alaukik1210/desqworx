-- Initialize database with Prisma schema
-- This script sets up the database structure for the booking system

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "citext";

-- These tables will be created by Prisma migrations
-- Run: npx prisma migrate dev --name init
-- This will:
-- 1. Create all tables defined in schema.prisma
-- 2. Set up indexes and relationships
-- 3. Create enums for UserRole, BookingStatus, RuleType
