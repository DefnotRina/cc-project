-- ==============================================================================
-- Cloud Web App Management System - Complete Database Schema for Supabase
-- ==============================================================================
-- Run this entire script in your Supabase project's SQL Editor (SQL Editor -> New Query -> Run)
-- This creates all required tables, relations, and open development RLS policies.
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Employees Table
CREATE TABLE IF NOT EXISTS employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    names TEXT NOT NULL,
    role TEXT NOT NULL,
    pay_type TEXT NOT NULL,
    base_salary NUMERIC,
    status TEXT NOT NULL DEFAULT 'Active', -- 'Active', 'On Leave', 'Inactive'
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Cash Advances Table
CREATE TABLE IF NOT EXISTS cash_advances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_name TEXT NOT NULL,
    date DATE NOT NULL,
    amount NUMERIC NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending', -- 'Pending', 'Deducted', 'Partially Deducted', 'Written-off'
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Packing & Production Table
CREATE TABLE IF NOT EXISTS packing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    cook_name TEXT NOT NULL,
    pack_size INTEGER NOT NULL,
    packs_produced INTEGER NOT NULL,
    production_type TEXT DEFAULT 'Packed',
    leftover_sticks INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Clients Table
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    contact_person TEXT,
    contact_number TEXT,
    address TEXT,
    is_concession BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Client Custom Pricing Table
CREATE TABLE IF NOT EXISTS client_pricing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,
    custom_price NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_no TEXT NOT NULL UNIQUE,
    client TEXT NOT NULL,
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
    name TEXT, 
    notes TEXT,
    delivery_deadline DATE,
    delivered_on DATE,
    payment_status TEXT CHECK (payment_status IN ('Unpaid', 'Partial', 'Paid', 'Gift', 'Concession')) DEFAULT 'Unpaid',
    order_status TEXT CHECK (order_status IN ('Pending', 'Delivered', 'Packed')) DEFAULT 'Pending',
    total_price NUMERIC NOT NULL DEFAULT 0,
    amount_paid NUMERIC NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES orders(order_no) ON DELETE CASCADE,
    product TEXT NOT NULL,
    pack_size INTEGER NOT NULL,
    qty INTEGER NOT NULL,
    price NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Order Payments Table
CREATE TABLE IF NOT EXISTS order_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES orders(order_no) ON DELETE CASCADE,
    amount NUMERIC NOT NULL,
    payment_date DATE NOT NULL,
    method TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. Order Adjustments Table (B.O. / Returns)
CREATE TABLE IF NOT EXISTS order_adjustments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES orders(order_no) ON DELETE CASCADE,
    type TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    product_name TEXT,
    quantity INTEGER,
    note TEXT,
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Raw Ingredients', 'Operational', 'Supplies', 'Giveaway', 'Raw Material', 'Miscellaneous')),
    item TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    qty INTEGER DEFAULT 1,
    unit TEXT,
    batch_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. Client Payments (Historical Collections) Table
CREATE TABLE IF NOT EXISTS client_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    date DATE NOT NULL,
    notes TEXT,
    is_historical BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 13. Payroll Receipts Table
CREATE TABLE IF NOT EXISTS payroll_receipts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_name TEXT NOT NULL,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    gross_income NUMERIC NOT NULL,
    ca_deduction NUMERIC NOT NULL DEFAULT 0,
    net_total NUMERIC NOT NULL,
    deductions_breakdown JSONB,
    bonuses_breakdown JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Enabling RLS with open policies allows the web app to query & update seamlessly
-- ==============================================================================

DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
          AND table_type = 'BASE TABLE'
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
        EXECUTE format('DROP POLICY IF EXISTS "Allow public access" ON public.%I;', t);
        EXECUTE format('CREATE POLICY "Allow public access" ON public.%I FOR ALL USING (true) WITH CHECK (true);', t);
    END LOOP;
END $$;

-- ==============================================================================
-- OPTIONAL: Sample Dummy Data (Uncomment if you want instant test data)
-- ==============================================================================
-- INSERT INTO employees (names, role, pay_type, base_salary, status) VALUES 
--   ('Alex Smith', 'Baker', 'Per Output', 0, 'Active'),
--   ('Taylor Jones', 'Packer', 'Daily', 500, 'Active');
-- 
-- INSERT INTO clients (name, contact_person, contact_number, address) VALUES 
--   ('Sample Store A', 'John Manager', '09123456789', '123 Market St');
