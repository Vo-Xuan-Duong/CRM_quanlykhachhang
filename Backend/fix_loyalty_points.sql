-- Fix loyalty_points column for existing customers
-- Run this script directly in your PostgreSQL database

-- Step 1: Update NULL values to 0
UPDATE customer SET loyalty_points = 0 WHERE loyalty_points IS NULL;

-- Step 2: Add NOT NULL constraint
ALTER TABLE customer ALTER COLUMN loyalty_points SET NOT NULL;

-- Step 3: Verify the fix
SELECT COUNT(*) as total_customers, 
       COUNT(loyalty_points) as customers_with_loyalty_points,
       MIN(loyalty_points) as min_points,
       MAX(loyalty_points) as max_points
FROM customer;
