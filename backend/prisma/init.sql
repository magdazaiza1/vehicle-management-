-- Initialize PostgreSQL database for Vehicle Management System
-- This file is automatically executed when the PostgreSQL container starts

-- Create database if it doesn't exist (handled by POSTGRES_DB env var)
-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create any additional indexes or constraints
-- (Prisma will handle the main schema creation)

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE vehicle_management TO admin;
