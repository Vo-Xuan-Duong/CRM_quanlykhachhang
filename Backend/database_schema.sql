-- =====================================================
-- CRM MOBILE STORE DATABASE SCHEMA
-- PostgreSQL Database Schema
-- Generated from Spring Boot JPA Models
-- =====================================================

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS refresh_tokens CASCADE;
DROP TABLE IF EXISTS customer_notifications CASCADE;
DROP TABLE IF EXISTS customer_feedback CASCADE;
DROP TABLE IF EXISTS customer_care_tasks CASCADE;
DROP TABLE IF EXISTS customer_interactions CASCADE;
DROP TABLE IF EXISTS customer_loyalty CASCADE;
DROP TABLE IF EXISTS marketing_campaigns CASCADE;
DROP TABLE IF EXISTS warranty_claims CASCADE;
DROP TABLE IF EXISTS warranties CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS role_permissions CASCADE;
DROP TABLE IF EXISTS permissions CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =====================================================
-- 1. AUTHENTICATION & AUTHORIZATION TABLES
-- =====================================================

-- Users table (System users/employees)
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255),
    email VARCHAR(255),
    full_name VARCHAR(255),
    password VARCHAR(255),
    profile_picture_url VARCHAR(500)
);

-- Roles table
CREATE TABLE roles (
    id BIGSERIAL PRIMARY KEY,
    role VARCHAR(255),
    description VARCHAR(500)
);

-- Permissions table
CREATE TABLE permissions (
    id BIGSERIAL PRIMARY KEY,
    permission VARCHAR(255),
    description VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User-Roles junction table (Many-to-Many)
CREATE TABLE user_roles (
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    role_id BIGINT REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

-- Role-Permissions junction table (Many-to-Many)
CREATE TABLE role_permissions (
    role_id BIGINT REFERENCES roles(id) ON DELETE CASCADE,
    permission_id BIGINT REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- Refresh tokens table
CREATE TABLE refresh_tokens (
    id VARCHAR(255) PRIMARY KEY,
    token VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. CUSTOMER MANAGEMENT TABLES
-- =====================================================

-- Customers table
CREATE TABLE customers (
    id BIGSERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE,
    address TEXT,
    date_of_birth DATE,
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'VIP', 'BLACKLISTED')),
    city VARCHAR(50),
    district VARCHAR(50),
    postal_code VARCHAR(10),
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Customer Loyalty table (One-to-One with Customer)
CREATE TABLE customer_loyalty (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT UNIQUE NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    total_points INTEGER NOT NULL DEFAULT 0,
    used_points INTEGER NOT NULL DEFAULT 0,
    available_points INTEGER NOT NULL DEFAULT 0,
    total_spent DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    tier VARCHAR(20) NOT NULL DEFAULT 'BRONZE' CHECK (tier IN ('BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'VIP')),
    last_purchase_date TIMESTAMP,
    tier_upgrade_date TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Customer Interactions table
CREATE TABLE customer_interactions (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('PHONE_CALL', 'EMAIL', 'SMS', 'IN_PERSON', 'COMPLAINT', 'INQUIRY', 'SUPPORT', 'FOLLOW_UP')),
    subject VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED')),
    follow_up_date TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Customer Care Tasks table
CREATE TABLE customer_care_tasks (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(30) NOT NULL CHECK (type IN ('FOLLOW_UP_CALL', 'BIRTHDAY_GREETING', 'WARRANTY_REMINDER', 'SATISFACTION_SURVEY', 'WINBACK_CONTACT', 'LOYALTY_REWARD', 'PRODUCT_INTRODUCTION', 'COMPLAINT_RESOLUTION', 'SERVICE_UPGRADE', 'GENERAL_CARE')),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'OVERDUE')),
    priority VARCHAR(10) NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    due_date TIMESTAMP NOT NULL,
    completed_at TIMESTAMP,
    notes TEXT,
    completion_notes TEXT,
    assigned_to BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Customer Feedback table
CREATE TABLE customer_feedback (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    order_id BIGINT REFERENCES orders(id) ON DELETE SET NULL,
    subject VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('COMPLAINT', 'COMPLIMENT', 'SUGGESTION', 'REVIEW', 'SUPPORT_REQUEST', 'WARRANTY_ISSUE', 'PRODUCT_INQUIRY', 'GENERAL')),
    rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
    status VARCHAR(20) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
    response TEXT,
    responded_at TIMESTAMP,
    responded_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Customer Notifications table
CREATE TABLE customer_notifications (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    type VARCHAR(30) NOT NULL CHECK (type IN ('PROMOTION', 'BIRTHDAY_GREETING', 'WARRANTY_REMINDER', 'LOYALTY_REWARD', 'NEW_PRODUCT', 'ORDER_UPDATE', 'PAYMENT_REMINDER', 'SATISFACTION_SURVEY', 'GENERAL_INFO')),
    channel VARCHAR(20) NOT NULL CHECK (channel IN ('EMAIL', 'SMS', 'PUSH_NOTIFICATION', 'IN_APP')),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'DELIVERED', 'READ', 'FAILED')),
    scheduled_at TIMESTAMP,
    sent_at TIMESTAMP,
    read_at TIMESTAMP,
    error_message TEXT,
    campaign_id BIGINT REFERENCES marketing_campaigns(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. PRODUCT MANAGEMENT TABLES
-- =====================================================

-- Products table
CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    -- Thông tin cơ bản
    name VARCHAR(200) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    -- Thông tin giá cả
    price DECIMAL(12,2) NOT NULL,
    cost DECIMAL(12,2) NOT NULL,
    original_price DECIMAL(12,2),
    discount_percent INTEGER,
    -- Thông tin kho hàng
    stock_quantity INTEGER NOT NULL,
    min_stock_level INTEGER,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'DISCONTINUED', 'OUT_OF_STOCK')),
    category VARCHAR(20) NOT NULL DEFAULT 'SMARTPHONE' CHECK (category IN ('SMARTPHONE', 'TABLET', 'ACCESSORY', 'CASE', 'CHARGER', 'HEADPHONE', 'SMARTWATCH')),
    -- Thông tin kỹ thuật cơ bản
    color VARCHAR(50),
    storage VARCHAR(50),
    operating_system VARCHAR(50),
    screen_size VARCHAR(50),
    camera VARCHAR(200),
    front_camera VARCHAR(100),
    back_camera VARCHAR(100),
    battery VARCHAR(100),
    warranty VARCHAR(100),
    -- IMEI cho điện thoại
    imei VARCHAR(15) UNIQUE,
    -- Thông tin kỹ thuật chi tiết
    chip VARCHAR(100),
    ram VARCHAR(20),
    screen_type VARCHAR(100),
    battery_capacity VARCHAR(100),
    charging_speed VARCHAR(20),
    -- Thông tin bán hàng và đánh giá
    sold_count INTEGER,
    rating DECIMAL(2,1),
    vote_text VARCHAR(50),
    title10 VARCHAR(100),
    -- Thông tin bổ sung từ CSV
    utility VARCHAR(100),
    utility5 VARCHAR(100),
    utility6 VARCHAR(100),
    utility7 VARCHAR(200),
    utility8 VARCHAR(100),
    utility9 VARCHAR(100),
    -- Thông tin hình ảnh và URL
    image_url VARCHAR(500),
    product_url VARCHAR(500),
    -- Timestamps
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Comments for products table
COMMENT ON TABLE products IS 'Bảng lưu trữ thông tin sản phẩm điện thoại và phụ kiện';
COMMENT ON COLUMN products.id IS 'Khóa chính của bảng sản phẩm';
COMMENT ON COLUMN products.name IS 'Tên đầy đủ của sản phẩm';
COMMENT ON COLUMN products.sku IS 'Mã SKU duy nhất của sản phẩm';
COMMENT ON COLUMN products.description IS 'Mô tả chi tiết sản phẩm';
COMMENT ON COLUMN products.brand IS 'Thương hiệu sản phẩm (Apple, Samsung, etc.)';
COMMENT ON COLUMN products.model IS 'Model sản phẩm (iPhone 16 Pro Max, etc.)';
COMMENT ON COLUMN products.price IS 'Giá bán hiện tại (VND)';
COMMENT ON COLUMN products.cost IS 'Giá vốn sản phẩm (VND)';
COMMENT ON COLUMN products.original_price IS 'Giá gốc trước khi giảm giá (VND)';
COMMENT ON COLUMN products.discount_percent IS 'Phần trăm giảm giá (-12%, -20%, etc.)';
COMMENT ON COLUMN products.stock_quantity IS 'Số lượng tồn kho hiện tại';
COMMENT ON COLUMN products.min_stock_level IS 'Mức tồn kho tối thiểu để cảnh báo';
COMMENT ON COLUMN products.status IS 'Trạng thái sản phẩm (ACTIVE, INACTIVE, DISCONTINUED, OUT_OF_STOCK)';
COMMENT ON COLUMN products.category IS 'Danh mục sản phẩm (SMARTPHONE, TABLET, ACCESSORY, etc.)';
COMMENT ON COLUMN products.color IS 'Màu sắc sản phẩm (Đen Titan, Xanh, etc.)';
COMMENT ON COLUMN products.storage IS 'Dung lượng lưu trữ (128GB, 256GB, etc.)';
COMMENT ON COLUMN products.operating_system IS 'Hệ điều hành (iOS 18, Android, etc.)';
COMMENT ON COLUMN products.screen_size IS 'Kích thước màn hình (6.9 inch, etc.)';
COMMENT ON COLUMN products.camera IS 'Thông tin camera cơ bản';
COMMENT ON COLUMN products.front_camera IS 'Thông tin camera trước (12 MP, etc.)';
COMMENT ON COLUMN products.back_camera IS 'Thông tin camera sau (Chính 48 MP & Phụ 48 MP, 12 MP)';
COMMENT ON COLUMN products.battery IS 'Thông tin pin cơ bản';
COMMENT ON COLUMN products.warranty IS 'Thông tin bảo hành (12 tháng, etc.)';
COMMENT ON COLUMN products.imei IS 'Mã IMEI duy nhất của điện thoại (15 ký tự)';
COMMENT ON COLUMN products.chip IS 'Thông tin chip xử lý (Apple A18 Pro, etc.)';
COMMENT ON COLUMN products.ram IS 'Dung lượng RAM (8 GB, 6 GB, etc.)';
COMMENT ON COLUMN products.screen_type IS 'Loại màn hình (Super Retina XDR, etc.)';
COMMENT ON COLUMN products.battery_capacity IS 'Dung lượng pin (33 giờ, 3349 mAh, etc.)';
COMMENT ON COLUMN products.charging_speed IS 'Tốc độ sạc (20 W, 25 W, etc.)';
COMMENT ON COLUMN products.sold_count IS 'Số lượng đã bán (232500, 25800, etc.)';
COMMENT ON COLUMN products.rating IS 'Đánh giá sản phẩm (4.9, 4.8, etc.)';
COMMENT ON COLUMN products.vote_text IS 'Đánh giá text (4.9)';
COMMENT ON COLUMN products.title10 IS 'Thông tin bán hàng (• Đã bán 232,5k)';
COMMENT ON COLUMN products.utility IS 'Thông tin tiện ích (Super Retina XDR)';
COMMENT ON COLUMN products.utility5 IS 'Thông tin RAM (RAM: 8 GB)';
COMMENT ON COLUMN products.utility6 IS 'Thông tin dung lượng (Dung lượng: 256 GB)';
COMMENT ON COLUMN products.utility7 IS 'Thông tin camera sau (Camera sau: Chính 48 MP & Phụ 48 MP, 12 MP)';
COMMENT ON COLUMN products.utility8 IS 'Thông tin camera trước (Camera trước: 12 MP)';
COMMENT ON COLUMN products.utility9 IS 'Thông tin pin (Pin 33 giờ, Sạc 20 W)';
COMMENT ON COLUMN products.image_url IS 'URL hình ảnh sản phẩm từ CDN';
COMMENT ON COLUMN products.product_url IS 'URL sản phẩm từ website gốc (TGDD)';
COMMENT ON COLUMN products.created_at IS 'Thời gian tạo sản phẩm';
COMMENT ON COLUMN products.updated_at IS 'Thời gian cập nhật sản phẩm';





-- =====================================================
-- 4. ORDER MANAGEMENT TABLES
-- =====================================================

-- Orders table
CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(20) UNIQUE NOT NULL,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    total_amount DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) NOT NULL,
    final_amount DECIMAL(12,2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED')),
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'E_WALLET', 'INSTALLMENT')),
    payment_status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'PAID', 'PARTIAL_PAID', 'FAILED', 'REFUNDED')),
    shipping_address TEXT,
    notes TEXT,
    sales_person_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    delivered_at TIMESTAMP
);

-- Order Items table
CREATE TABLE order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 5. PAYMENT MANAGEMENT TABLES
-- =====================================================

-- Payments table
CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    payment_number VARCHAR(30) UNIQUE NOT NULL,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL,
    method VARCHAR(20) NOT NULL CHECK (method IN ('CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'E_WALLET', 'QR_CODE', 'INSTALLMENT', 'CRYPTO', 'CHECK')),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED', 'REFUNDED', 'PARTIAL_REFUNDED', 'CHARGEBACK')),
    type VARCHAR(20) NOT NULL CHECK (type IN ('FULL_PAYMENT', 'PARTIAL_PAYMENT', 'DEPOSIT', 'INSTALLMENT', 'REFUND', 'ADVANCE_PAYMENT')),
    transaction_id VARCHAR(100),
    reference_number VARCHAR(100),
    card_last_four_digits VARCHAR(100),
    card_type VARCHAR(50),
    bank_name VARCHAR(100),
    gateway_response VARCHAR(100),
    notes TEXT,
    processed_at TIMESTAMP,
    refunded_at TIMESTAMP,
    refund_amount DECIMAL(12,2),
    refund_reason TEXT,
    processed_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 6. WARRANTY MANAGEMENT TABLES
-- =====================================================

-- Warranties table
CREATE TABLE warranties (
    id BIGSERIAL PRIMARY KEY,
    warranty_number VARCHAR(30) UNIQUE NOT NULL,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    order_id BIGINT REFERENCES orders(id) ON DELETE SET NULL,
    purchase_date DATE NOT NULL,
    warranty_start_date DATE NOT NULL,
    warranty_end_date DATE NOT NULL,
    warranty_period_months INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'CLAIMED', 'VOIDED', 'TRANSFERRED')),
    type VARCHAR(20) NOT NULL CHECK (type IN ('MANUFACTURER', 'EXTENDED', 'STORE', 'PREMIUM')),
    warranty_terms TEXT,
    notes TEXT,
    serial_number VARCHAR(100),
    imei VARCHAR(100),
    issued_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Warranty Claims table
CREATE TABLE warranty_claims (
    id BIGSERIAL PRIMARY KEY,
    claim_number VARCHAR(30) UNIQUE NOT NULL,
    warranty_id BIGINT NOT NULL REFERENCES warranties(id) ON DELETE CASCADE,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    issue_description VARCHAR(200) NOT NULL,
    detailed_description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED', 'ON_HOLD')),
    type VARCHAR(20) NOT NULL CHECK (type IN ('REPAIR', 'REPLACEMENT', 'REFUND', 'PARTS_REPLACEMENT', 'SOFTWARE_ISSUE', 'HARDWARE_ISSUE')),
    priority VARCHAR(10) CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    estimated_cost DECIMAL(10,2),
    actual_cost DECIMAL(10,2),
    resolution TEXT,
    technician_notes TEXT,
    submitted_at TIMESTAMP,
    reviewed_at TIMESTAMP,
    approved_at TIMESTAMP,
    completed_at TIMESTAMP,
    rejected_at TIMESTAMP,
    rejection_reason TEXT,
    submitted_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    reviewed_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    assigned_technician BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 7. MARKETING TABLES
-- =====================================================

-- Marketing Campaigns table
CREATE TABLE marketing_campaigns (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(30) NOT NULL CHECK (type IN ('EMAIL', 'SMS', 'PUSH_NOTIFICATION', 'BIRTHDAY_PROMOTION', 'LOYALTY_REWARD', 'NEW_PRODUCT', 'SEASONAL_SALE', 'WINBACK')),
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SCHEDULED', 'RUNNING', 'COMPLETED', 'PAUSED', 'CANCELLED')),
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    content TEXT,
    discount_code VARCHAR(50),
    discount_percentage INTEGER,
    target_age_min INTEGER,
    target_age_max INTEGER,
    target_gender VARCHAR(10) CHECK (target_gender IN ('MALE', 'FEMALE', 'OTHER')),
    target_tier VARCHAR(20) CHECK (target_tier IN ('BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'VIP')),
    sent_count INTEGER DEFAULT 0,
    open_count INTEGER DEFAULT 0,
    click_count INTEGER DEFAULT 0,
    created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

-- Customers indexes
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_phone ON customers(phone_number);
CREATE INDEX idx_customers_status ON customers(status);



-- Products indexes
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_imei ON products(imei);



-- Orders indexes
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- Payments indexes
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_customer_id ON payments(customer_id);
CREATE INDEX idx_payments_status ON payments(status);

-- Warranties indexes
CREATE INDEX idx_warranties_customer_id ON warranties(customer_id);
CREATE INDEX idx_warranties_product_id ON warranties(product_id);
CREATE INDEX idx_warranties_status ON warranties(status);

-- Customer interactions indexes
CREATE INDEX idx_customer_interactions_customer_id ON customer_interactions(customer_id);
CREATE INDEX idx_customer_interactions_user_id ON customer_interactions(user_id);

-- Customer care tasks indexes
CREATE INDEX idx_customer_care_tasks_customer_id ON customer_care_tasks(customer_id);
CREATE INDEX idx_customer_care_tasks_assigned_to ON customer_care_tasks(assigned_to);
CREATE INDEX idx_customer_care_tasks_status ON customer_care_tasks(status);
CREATE INDEX idx_customer_care_tasks_due_date ON customer_care_tasks(due_date);

-- =====================================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to tables with updated_at column
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_warranties_updated_at BEFORE UPDATE ON warranties FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_warranty_claims_updated_at BEFORE UPDATE ON warranty_claims FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_care_tasks_updated_at BEFORE UPDATE ON customer_care_tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_feedback_updated_at BEFORE UPDATE ON customer_feedback FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_loyalty_updated_at BEFORE UPDATE ON customer_loyalty FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_campaigns_updated_at BEFORE UPDATE ON marketing_campaigns FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_permissions_updated_at BEFORE UPDATE ON permissions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



-- =====================================================
-- SAMPLE DATA INSERTION (Optional)
-- =====================================================

-- Insert sample roles
INSERT INTO roles (role, description) VALUES 
('ADMIN', 'System Administrator'),
('MANAGER', 'Store Manager'),
('SALES', 'Sales Person'),
('CUSTOMER_SERVICE', 'Customer Service Representative');

-- Insert sample permissions
INSERT INTO permissions (permission, description) VALUES 
('USER_CREATE', 'Create users'),
('USER_READ', 'Read user information'),
('USER_UPDATE', 'Update user information'),
('USER_DELETE', 'Delete users'),
('CUSTOMER_CREATE', 'Create customers'),
('CUSTOMER_READ', 'Read customer information'),
('CUSTOMER_UPDATE', 'Update customer information'),
('CUSTOMER_DELETE', 'Delete customers'),
('ORDER_CREATE', 'Create orders'),
('ORDER_READ', 'Read order information'),
('ORDER_UPDATE', 'Update order information'),
('ORDER_DELETE', 'Delete orders'),
('PRODUCT_CREATE', 'Create products'),
('PRODUCT_READ', 'Read product information'),
('PRODUCT_UPDATE', 'Update product information'),
('PRODUCT_DELETE', 'Delete products');

-- Insert sample admin user
INSERT INTO users (username, email, full_name, password) VALUES 
('admin', 'admin@mobilestore.com', 'System Administrator', '$2a$10$encrypted_password_here');

-- Assign admin role to admin user
INSERT INTO user_roles (user_id, role_id) VALUES (1, 1);

-- Assign all permissions to admin role
INSERT INTO role_permissions (role_id, permission_id) 
SELECT 1, id FROM permissions;

-- Insert sample products with detailed iPhone data from CSV
INSERT INTO products (name, sku, description, brand, model, price, cost, stock_quantity, min_stock_level, category, color, storage, operating_system, screen_size, camera, front_camera, back_camera, battery, warranty, image_url, imei, chip, ram, screen_type, battery_capacity, charging_speed, sold_count, rating, product_url, discount_percent, original_price, utility, utility5, utility6, utility7, utility8, utility9, vote_text, title10) VALUES 
('iPhone 16 Pro Max 256GB', 'IP16PM-256-BLK', 'iPhone 16 Pro Max 256GB Đen Titan', 'Apple', 'iPhone 16 Pro Max', 30090000, 24000000, 15, 5, 'SMARTPHONE', 'Đen Titan', '256GB', 'iOS 18', '6.9 inch', 'Camera sau: Chính 48 MP & Phụ 48 MP, 12 MP', '12 MP', 'Chính 48 MP & Phụ 48 MP, 12 MP', 'Pin 33 giờ', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/329149/iphone-16-pro-max-sa-mac-thumb-1-600x600.jpg', '123456789012345', 'Chip Apple A18 Pro 6 nhân', '8 GB', 'Super Retina XDR', '33 giờ', '20 W', 232500, 4.9, 'https://www.thegioididong.com/dtdd/iphone-16-pro-max', -12, 34290000, 'Super Retina XDR', 'RAM: 8 GB', 'Dung lượng: 256 GB', 'Camera sau: Chính 48 MP & Phụ 48 MP, 12 MP', 'Camera trước: 12 MP', 'Pin 33 giờ,  Sạc 20 W', '4.9', '• Đã bán 232,5k'),
('iPhone 16 Pro 128GB', 'IP16P-128-TIT', 'iPhone 16 Pro 128GB Titan', 'Apple', 'iPhone 16 Pro', 25090000, 20000000, 20, 8, 'SMARTPHONE', 'Titan', '128GB', 'iOS 18', '6.3 inch', 'Camera sau: Chính 48 MP & Phụ 48 MP, 12 MP', '12 MP', 'Chính 48 MP & Phụ 48 MP, 12 MP', 'Pin 27 giờ', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-sa-mac.png', '123456789012346', 'Chip Apple A18 Pro 6 nhân', '8 GB', 'Super Retina XDR', '27 giờ', '20 W', 25800, 4.9, 'https://www.thegioididong.com/dtdd/iphone-16-pro', -11, 28390000, 'Super Retina XDR', 'RAM: 8 GB', 'Dung lượng: 128 GB', 'Camera sau: Chính 48 MP & Phụ 48 MP, 12 MP', 'Camera trước: 12 MP', 'Pin 27 giờ,  Sạc 20 W', '4.9', '• Đã bán 25,8k'),
('iPhone 16 Plus 128GB', 'IP16PL-128-BLU', 'iPhone 16 Plus 128GB Xanh', 'Apple', 'iPhone 16 Plus', 22190000, 17500000, 25, 10, 'SMARTPHONE', 'Xanh', '128GB', 'iOS 18', '6.7 inch', 'Camera sau: Chính 48 MP & Phụ 12 MP', '12 MP', 'Chính 48 MP & Phụ 12 MP', 'Pin 27 giờ', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/329138/iphone-16-plus-xanh-thumb-600x600.jpg', '123456789012347', 'Chip Apple A18 6 nhân', '8 GB', 'Super Retina XDR', '27 giờ', '20 W', 17300, 4.9, 'https://www.thegioididong.com/dtdd/iphone-16-plus', -12, 25490000, 'Super Retina XDR', 'RAM: 8 GB', 'Dung lượng: 128 GB', 'Camera sau: Chính 48 MP & Phụ 12 MP', 'Camera trước: 12 MP', 'Pin 27 giờ,  Sạc 20 W', '4.9', '• Đã bán 17,3k'),
('iPhone 16 128GB', 'IP16-128-BLU', 'iPhone 16 128GB Xanh', 'Apple', 'iPhone 16', 19090000, 15000000, 30, 12, 'SMARTPHONE', 'Xanh', '128GB', 'iOS 18', '6.1 inch', 'Camera sau: Chính 48 MP & Phụ 12 MP', '12 MP', 'Chính 48 MP & Phụ 12 MP', 'Pin 22 giờ', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/329135/iphone-16-blue-600x600.png', '123456789012348', 'Chip Apple A18 6 nhân', '8 GB', 'Super Retina XDR', '22 giờ', '20 W', 17300, 4.9, 'https://www.thegioididong.com/dtdd/iphone-16?utm_flashsale=1', -15, 22490000, 'Super Retina XDR', 'RAM: 8 GB', 'Dung lượng: 128 GB', 'Camera sau: Chính 48 MP & Phụ 12 MP', 'Camera trước: 12 MP', 'Pin 22 giờ,  Sạc 20 W', '4.9', '• Đã bán 17,3k'),
('iPhone 16e 128GB', 'IP16E-128-WHT', 'iPhone 16e 128GB Trắng', 'Apple', 'iPhone 16e', 16290000, 13000000, 35, 15, 'SMARTPHONE', 'Trắng', '128GB', 'iOS 18', '6.1 inch', 'Camera sau: 48 MP', '12 MP', '48 MP', 'Pin 26 giờ', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/334864/iphone-16e-white-thumb-600x600.jpg', '123456789012349', 'Chip Apple A18 6 nhân', '8 GB', 'Super Retina XDR', '26 giờ', '20 W', 3900, 4.9, 'https://www.thegioididong.com/dtdd/iphone-16e?utm_flashsale=1', -2, 16690000, 'Super Retina XDR', 'RAM: 8 GB', 'Dung lượng: 128 GB', 'Camera sau: 48 MP', 'Camera trước: 12 MP', 'Pin 26 giờ,  Sạc 20 W', '4.9', '• Đã bán 3,9k'),
('iPhone 15 128GB', 'IP15-128-PNK', 'iPhone 15 128GB Hồng', 'Apple', 'iPhone 15', 15590000, 12000000, 40, 18, 'SMARTPHONE', 'Hồng', '128GB', 'iOS 17', '6.1 inch', 'Camera sau: Chính 48 MP & Phụ 12 MP', '12 MP', 'Chính 48 MP & Phụ 12 MP', 'Pin 3349 mAh', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/281570/iphone-15-hong-thumb-1-600x600.jpg', '123456789012350', 'Chip Apple A16 Bionic', '6 GB', 'Super Retina XDR', '3349 mAh', '20 W', 84200, 4.9, 'https://www.thegioididong.com/dtdd/iphone-15', -20, 19590000, 'Super Retina XDR', 'RAM: 6 GB', 'Dung lượng: 128 GB', 'Camera sau: Chính 48 MP & Phụ 12 MP', 'Camera trước: 12 MP', 'Pin 3349 mAh,  Sạc 20 W', '4.9', '• Đã bán 84,2k'),
('iPhone 15 Plus 128GB', 'IP15PL-128-GRN', 'iPhone 15 Plus 128GB Xanh lá', 'Apple', 'iPhone 15 Plus', 19290000, 15000000, 22, 8, 'SMARTPHONE', 'Xanh lá', '128GB', 'iOS 17', '6.7 inch', 'Camera sau: Chính 48 MP & Phụ 12 MP', '12 MP', 'Chính 48 MP & Phụ 12 MP', 'Pin 4383 mAh', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/303891/iphone-15-plus-xanh-la-128gb-thumb-600x600.jpg', '123456789012351', 'Chip Apple A16 Bionic', '6 GB', 'Super Retina XDR', '4383 mAh', '20 W', 52000, 4.9, 'https://www.thegioididong.com/dtdd/iphone-15-plus?utm_flashsale=1', -14, 22490000, 'Super Retina XDR', 'RAM: 6 GB', 'Dung lượng: 128 GB', 'Camera sau: Chính 48 MP & Phụ 12 MP', 'Camera trước: 12 MP', 'Pin 4383 mAh,  Sạc 20 W', '4.9', '• Đã bán 52k'),
('iPhone 15 Pro Max 256GB', 'IP15PM-256-BLU', 'iPhone 15 Pro Max 256GB Xanh', 'Apple', 'iPhone 15 Pro Max', 29390000, 23500000, 12, 4, 'SMARTPHONE', 'Xanh', '256GB', 'iOS 17', '6.7 inch', 'Camera sau: Chính 48 MP & Phụ 12 MP, 12 MP', '12 MP', 'Chính 48 MP & Phụ 12 MP, 12 MP', 'Pin 4422 mAh', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/305658/iphone-15-pro-max-blue-thumbnew-600x600.jpg', '123456789012352', 'Chip Apple A17 Pro 6 nhân', '8 GB', 'Super Retina XDR', '4422 mAh', '20 W', 243400, 4.9, 'https://www.thegioididong.com/dtdd/iphone-15-pro-max?utm_flashsale=1', -3, 30390000, 'Super Retina XDR', 'RAM: 8 GB', 'Dung lượng: 256 GB', 'Camera sau: Chính 48 MP & Phụ 12 MP, 12 MP', 'Camera trước: 12 MP', 'Pin 4422 mAh,  Sạc 20 W', '4.9', '• Đã bán 243,4k'),
('iPhone 13 128GB', 'IP13-128-STL', 'iPhone 13 128GB Starlight', 'Apple', 'iPhone 13', 11690000, 9000000, 50, 20, 'SMARTPHONE', 'Starlight', '128GB', 'iOS 17', '6.1 inch', 'Camera sau: 2 camera 12 MP', '12 MP', '2 camera 12 MP', 'Pin 3240 mAh', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/223602/iphone-13-starlight-1-600x600.jpg', '123456789012353', 'Chip Apple A15 Bionic', '4 GB', 'Super Retina XDR', '3240 mAh', '20 W', 237200, 4.9, 'https://www.thegioididong.com/dtdd/iphone-13?utm_flashsale=1', -20, 14690000, 'Super Retina XDR', 'RAM: 4 GB', 'Dung lượng: 128 GB', 'Camera sau: 2 camera 12 MP', 'Camera trước: 12 MP', 'Pin 3240 mAh,  Sạc 20 W', '4.9', '• Đã bán 237,2k'),
('iPhone 14 128GB', 'IP14-128-BLU', 'iPhone 14 128GB Xanh', 'Apple', 'iPhone 14', 12690000, 10000000, 35, 15, 'SMARTPHONE', 'Xanh', '128GB', 'iOS 17', '6.1 inch', 'Camera sau: 2 camera 12 MP', '12 MP', '2 camera 12 MP', 'Pin 3279 mAh', '12 tháng', 'https://cdn.tgdd.vn/Products/Images/42/240259/iPhone-14-plus-thumb-xanh-600x600.jpg', '123456789012354', 'Chip Apple A15 Bionic', '6 GB', 'Super Retina XDR', '3279 mAh', '20 W', 47800, 4.9, 'https://www.thegioididong.com/dtdd/iphone-14', -27, 17590000, 'Super Retina XDR', 'RAM: 6 GB', 'Dung lượng: 128 GB', 'Camera sau: 2 camera 12 MP', 'Camera trước: 12 MP', 'Pin 3279 mAh,  Sạc 20 W', '4.9', '• Đã bán 47,8k');



-- =====================================================
-- GHI CHÚ CHI TIẾT BẰNG TIẾNG VIỆT
-- =====================================================

-- =====================================================
-- 1. BẢNG QUẢN LÝ NGƯỜI DÙNG HỆ THỐNG
-- =====================================================

COMMENT ON TABLE users IS 'Bảng lưu thông tin nhân viên/quản trị viên hệ thống CRM';
COMMENT ON COLUMN users.id IS 'ID duy nhất của người dùng';
COMMENT ON COLUMN users.username IS 'Tên đăng nhập vào hệ thống';
COMMENT ON COLUMN users.email IS 'Email liên lạc của nhân viên';
COMMENT ON COLUMN users.full_name IS 'Họ và tên đầy đủ của nhân viên';
COMMENT ON COLUMN users.password IS 'Mật khẩu đã mã hóa';
COMMENT ON COLUMN users.profile_picture_url IS 'Đường dẫn ảnh đại diện';

COMMENT ON TABLE roles IS 'Bảng định nghĩa các vai trò trong hệ thống';
COMMENT ON COLUMN roles.id IS 'ID duy nhất của vai trò';
COMMENT ON COLUMN roles.role IS 'Tên vai trò (ADMIN, MANAGER, SALES, etc.)';
COMMENT ON COLUMN roles.description IS 'Mô tả chi tiết về vai trò';

COMMENT ON TABLE permissions IS 'Bảng quản lý các quyền hạn chi tiết';
COMMENT ON COLUMN permissions.id IS 'ID duy nhất của quyền';
COMMENT ON COLUMN permissions.permission IS 'Tên quyền (USER_CREATE, CUSTOMER_READ, etc.)';
COMMENT ON COLUMN permissions.description IS 'Mô tả chi tiết về quyền';
COMMENT ON COLUMN permissions.created_at IS 'Thời gian tạo quyền';
COMMENT ON COLUMN permissions.updated_at IS 'Thời gian cập nhật quyền';

COMMENT ON TABLE user_roles IS 'Bảng quan hệ nhiều-nhiều giữa User và Role';
COMMENT ON COLUMN user_roles.user_id IS 'ID của người dùng';
COMMENT ON COLUMN user_roles.role_id IS 'ID của vai trò';

COMMENT ON TABLE role_permissions IS 'Bảng quan hệ nhiều-nhiều giữa Role và Permission';
COMMENT ON COLUMN role_permissions.role_id IS 'ID của vai trò';
COMMENT ON COLUMN role_permissions.permission_id IS 'ID của quyền';

COMMENT ON TABLE refresh_tokens IS 'Bảng lưu token làm mới cho JWT authentication';
COMMENT ON COLUMN refresh_tokens.id IS 'ID duy nhất của refresh token';
COMMENT ON COLUMN refresh_tokens.token IS 'Token làm mới đã mã hóa';
COMMENT ON COLUMN refresh_tokens.created_at IS 'Thời gian tạo token';

-- =====================================================
-- 2. BẢNG QUẢN LÝ KHÁCH HÀNG
-- =====================================================

COMMENT ON TABLE customers IS 'Bảng lưu thông tin chi tiết của khách hàng';
COMMENT ON COLUMN customers.id IS 'ID duy nhất của khách hàng';
COMMENT ON COLUMN customers.first_name IS 'Tên của khách hàng';
COMMENT ON COLUMN customers.last_name IS 'Họ của khách hàng';
COMMENT ON COLUMN customers.phone_number IS 'Số điện thoại liên lạc (duy nhất)';
COMMENT ON COLUMN customers.email IS 'Email liên lạc (duy nhất)';
COMMENT ON COLUMN customers.address IS 'Địa chỉ chi tiết của khách hàng';
COMMENT ON COLUMN customers.date_of_birth IS 'Ngày sinh của khách hàng';
COMMENT ON COLUMN customers.gender IS 'Giới tính (MALE/FEMALE/OTHER)';
COMMENT ON COLUMN customers.status IS 'Trạng thái khách hàng (ACTIVE/INACTIVE/VIP/BLACKLISTED)';
COMMENT ON COLUMN customers.city IS 'Thành phố';
COMMENT ON COLUMN customers.district IS 'Quận/Huyện';
COMMENT ON COLUMN customers.postal_code IS 'Mã bưu điện';
COMMENT ON COLUMN customers.notes IS 'Ghi chú về khách hàng';
COMMENT ON COLUMN customers.created_at IS 'Thời gian tạo hồ sơ khách hàng';
COMMENT ON COLUMN customers.updated_at IS 'Thời gian cập nhật thông tin';

COMMENT ON TABLE customer_loyalty IS 'Bảng quản lý chương trình tích điểm và phân cấp khách hàng';
COMMENT ON COLUMN customer_loyalty.id IS 'ID duy nhất của loyalty record';
COMMENT ON COLUMN customer_loyalty.customer_id IS 'ID của khách hàng (quan hệ 1-1)';
COMMENT ON COLUMN customer_loyalty.total_points IS 'Tổng điểm đã tích lũy';
COMMENT ON COLUMN customer_loyalty.used_points IS 'Số điểm đã sử dụng';
COMMENT ON COLUMN customer_loyalty.available_points IS 'Số điểm có thể sử dụng';
COMMENT ON COLUMN customer_loyalty.total_spent IS 'Tổng tiền đã chi tiêu';
COMMENT ON COLUMN customer_loyalty.tier IS 'Cấp độ khách hàng (BRONZE/SILVER/GOLD/PLATINUM/VIP)';
COMMENT ON COLUMN customer_loyalty.last_purchase_date IS 'Ngày mua hàng gần nhất';
COMMENT ON COLUMN customer_loyalty.tier_upgrade_date IS 'Ngày nâng cấp cấp độ';

COMMENT ON TABLE customer_interactions IS 'Bảng lưu lịch sử tương tác với khách hàng';
COMMENT ON COLUMN customer_interactions.id IS 'ID duy nhất của interaction';
COMMENT ON COLUMN customer_interactions.customer_id IS 'ID của khách hàng';
COMMENT ON COLUMN customer_interactions.user_id IS 'ID của nhân viên tương tác';
COMMENT ON COLUMN customer_interactions.type IS 'Loại tương tác (PHONE_CALL/EMAIL/SMS/IN_PERSON/COMPLAINT/INQUIRY/SUPPORT/FOLLOW_UP)';
COMMENT ON COLUMN customer_interactions.subject IS 'Tiêu đề của tương tác';
COMMENT ON COLUMN customer_interactions.description IS 'Nội dung chi tiết của tương tác';
COMMENT ON COLUMN customer_interactions.status IS 'Trạng thái tương tác (OPEN/IN_PROGRESS/RESOLVED/CLOSED/CANCELLED)';
COMMENT ON COLUMN customer_interactions.follow_up_date IS 'Ngày cần theo dõi tiếp';

COMMENT ON TABLE customer_care_tasks IS 'Bảng quản lý nhiệm vụ chăm sóc khách hàng';
COMMENT ON COLUMN customer_care_tasks.id IS 'ID duy nhất của task';
COMMENT ON COLUMN customer_care_tasks.customer_id IS 'ID của khách hàng cần chăm sóc';
COMMENT ON COLUMN customer_care_tasks.title IS 'Tiêu đề nhiệm vụ';
COMMENT ON COLUMN customer_care_tasks.description IS 'Mô tả chi tiết nhiệm vụ';
COMMENT ON COLUMN customer_care_tasks.type IS 'Loại nhiệm vụ (FOLLOW_UP_CALL/BIRTHDAY_GREETING/WARRANTY_REMINDER/SATISFACTION_SURVEY/WINBACK_CONTACT/LOYALTY_REWARD/PRODUCT_INTRODUCTION/COMPLAINT_RESOLUTION/SERVICE_UPGRADE/GENERAL_CARE)';
COMMENT ON COLUMN customer_care_tasks.status IS 'Trạng thái nhiệm vụ (PENDING/IN_PROGRESS/COMPLETED/CANCELLED/OVERDUE)';
COMMENT ON COLUMN customer_care_tasks.priority IS 'Mức độ ưu tiên (LOW/MEDIUM/HIGH/URGENT)';
COMMENT ON COLUMN customer_care_tasks.due_date IS 'Hạn hoàn thành nhiệm vụ';
COMMENT ON COLUMN customer_care_tasks.completed_at IS 'Thời gian hoàn thành';
COMMENT ON COLUMN customer_care_tasks.notes IS 'Ghi chú về nhiệm vụ';
COMMENT ON COLUMN customer_care_tasks.completion_notes IS 'Ghi chú khi hoàn thành';
COMMENT ON COLUMN customer_care_tasks.assigned_to IS 'ID nhân viên được giao nhiệm vụ';
COMMENT ON COLUMN customer_care_tasks.created_by IS 'ID nhân viên tạo nhiệm vụ';

COMMENT ON TABLE customer_feedback IS 'Bảng lưu phản hồi và đánh giá từ khách hàng';
COMMENT ON COLUMN customer_feedback.id IS 'ID duy nhất của feedback';
COMMENT ON COLUMN customer_feedback.customer_id IS 'ID của khách hàng gửi feedback';
COMMENT ON COLUMN customer_feedback.order_id IS 'ID đơn hàng liên quan (nếu có)';
COMMENT ON COLUMN customer_feedback.subject IS 'Tiêu đề phản hồi';
COMMENT ON COLUMN customer_feedback.content IS 'Nội dung chi tiết phản hồi';
COMMENT ON COLUMN customer_feedback.type IS 'Loại phản hồi (COMPLAINT/COMPLIMENT/SUGGESTION/REVIEW/SUPPORT_REQUEST/WARRANTY_ISSUE/PRODUCT_INQUIRY/GENERAL)';
COMMENT ON COLUMN customer_feedback.rating IS 'Đánh giá từ 1-5 sao';
COMMENT ON COLUMN customer_feedback.status IS 'Trạng thái xử lý (NEW/IN_PROGRESS/RESOLVED/CLOSED)';
COMMENT ON COLUMN customer_feedback.response IS 'Phản hồi của nhân viên';
COMMENT ON COLUMN customer_feedback.responded_at IS 'Thời gian phản hồi';
COMMENT ON COLUMN customer_feedback.responded_by IS 'ID nhân viên phản hồi';

COMMENT ON TABLE customer_notifications IS 'Bảng quản lý thông báo gửi đến khách hàng';
COMMENT ON COLUMN customer_notifications.id IS 'ID duy nhất của notification';
COMMENT ON COLUMN customer_notifications.customer_id IS 'ID khách hàng nhận thông báo';
COMMENT ON COLUMN customer_notifications.title IS 'Tiêu đề thông báo';
COMMENT ON COLUMN customer_notifications.content IS 'Nội dung thông báo';
COMMENT ON COLUMN customer_notifications.type IS 'Loại thông báo (PROMOTION/BIRTHDAY_GREETING/WARRANTY_REMINDER/LOYALTY_REWARD/NEW_PRODUCT/ORDER_UPDATE/PAYMENT_REMINDER/SATISFACTION_SURVEY/GENERAL_INFO)';
COMMENT ON COLUMN customer_notifications.channel IS 'Kênh gửi thông báo (EMAIL/SMS/PUSH_NOTIFICATION/IN_APP)';
COMMENT ON COLUMN customer_notifications.status IS 'Trạng thái gửi (PENDING/SENT/DELIVERED/READ/FAILED)';
COMMENT ON COLUMN customer_notifications.scheduled_at IS 'Thời gian lên lịch gửi';
COMMENT ON COLUMN customer_notifications.sent_at IS 'Thời gian đã gửi';
COMMENT ON COLUMN customer_notifications.read_at IS 'Thời gian khách hàng đọc';
COMMENT ON COLUMN customer_notifications.error_message IS 'Thông báo lỗi nếu gửi thất bại';
COMMENT ON COLUMN customer_notifications.campaign_id IS 'ID chiến dịch marketing liên quan';

-- =====================================================
-- 3. BẢNG QUẢN LÝ SẢN PHẨM
-- =====================================================

COMMENT ON TABLE products IS 'Bảng quản lý kho sản phẩm điện thoại và phụ kiện';
COMMENT ON COLUMN products.id IS 'ID duy nhất của sản phẩm';
COMMENT ON COLUMN products.name IS 'Tên sản phẩm';
COMMENT ON COLUMN products.sku IS 'Mã SKU duy nhất của sản phẩm';
COMMENT ON COLUMN products.description IS 'Mô tả chi tiết sản phẩm';
COMMENT ON COLUMN products.brand IS 'Thương hiệu sản phẩm';
COMMENT ON COLUMN products.model IS 'Model sản phẩm';
COMMENT ON COLUMN products.price IS 'Giá bán ra';
COMMENT ON COLUMN products.cost IS 'Giá vốn';
COMMENT ON COLUMN products.stock_quantity IS 'Số lượng tồn kho';
COMMENT ON COLUMN products.min_stock_level IS 'Mức tồn kho tối thiểu';
COMMENT ON COLUMN products.status IS 'Trạng thái sản phẩm (ACTIVE/INACTIVE/DISCONTINUED/OUT_OF_STOCK)';
COMMENT ON COLUMN products.category IS 'Danh mục sản phẩm (SMARTPHONE/TABLET/ACCESSORY/CASE/CHARGER/HEADPHONE/SMARTWATCH)';
COMMENT ON COLUMN products.color IS 'Màu sắc sản phẩm';
COMMENT ON COLUMN products.storage IS 'Dung lượng lưu trữ';
COMMENT ON COLUMN products.operating_system IS 'Hệ điều hành';
COMMENT ON COLUMN products.screen_size IS 'Kích thước màn hình';
COMMENT ON COLUMN products.camera IS 'Thông số camera';
COMMENT ON COLUMN products.battery IS 'Thông số pin';
COMMENT ON COLUMN products.warranty IS 'Thông tin bảo hành';
COMMENT ON COLUMN products.image_url IS 'Đường dẫn ảnh sản phẩm';
COMMENT ON COLUMN products.imei IS 'Số IMEI của sản phẩm (15 chữ số)';
COMMENT ON COLUMN products.chip IS 'Chip xử lý (Apple A18 Pro, A16 Bionic, etc.)';
COMMENT ON COLUMN products.ram IS 'RAM (8 GB, 6 GB, 4 GB)';
COMMENT ON COLUMN products.screen_type IS 'Loại màn hình (Super Retina XDR, etc.)';
COMMENT ON COLUMN products.battery_capacity IS 'Dung lượng pin (33 giờ, 27 giờ, etc.)';
COMMENT ON COLUMN products.charging_speed IS 'Tốc độ sạc (20 W, 25 W, etc.)';
COMMENT ON COLUMN products.sold_count IS 'Số lượng đã bán';
COMMENT ON COLUMN products.rating IS 'Đánh giá (4.9, 4.8, etc.)';
COMMENT ON COLUMN products.product_url IS 'URL sản phẩm từ TGDD';
COMMENT ON COLUMN products.discount_percent IS 'Phần trăm giảm giá (-12%, -20%, etc.)';
COMMENT ON COLUMN products.original_price IS 'Giá gốc trước khi giảm giá';
COMMENT ON COLUMN products.utility IS 'Thông tin tiện ích (Super Retina XDR)';
COMMENT ON COLUMN products.utility5 IS 'Thông tin RAM (RAM: 8 GB)';
COMMENT ON COLUMN products.utility6 IS 'Thông tin dung lượng (Dung lượng: 256 GB)';
COMMENT ON COLUMN products.utility7 IS 'Thông tin camera sau (Camera sau: Chính 48 MP & Phụ 48 MP, 12 MP)';
COMMENT ON COLUMN products.utility8 IS 'Thông tin camera trước (Camera trước: 12 MP)';
COMMENT ON COLUMN products.utility9 IS 'Thông tin pin (Pin 33 giờ, Sạc 20 W)';
COMMENT ON COLUMN products.vote_text IS 'Đánh giá text (4.9)';
COMMENT ON COLUMN products.title10 IS 'Thông tin bán hàng (• Đã bán 232,5k)';

-- =====================================================
-- 4. BẢNG QUẢN LÝ ĐƠN HÀNG
-- =====================================================

COMMENT ON TABLE orders IS 'Bảng quản lý đơn hàng của khách hàng';
COMMENT ON COLUMN orders.id IS 'ID duy nhất của đơn hàng';
COMMENT ON COLUMN orders.order_number IS 'Mã đơn hàng duy nhất';
COMMENT ON COLUMN orders.customer_id IS 'ID khách hàng đặt hàng';
COMMENT ON COLUMN orders.total_amount IS 'Tổng tiền hàng';
COMMENT ON COLUMN orders.discount_amount IS 'Số tiền giảm giá';
COMMENT ON COLUMN orders.final_amount IS 'Số tiền cuối cùng phải trả';
COMMENT ON COLUMN orders.status IS 'Trạng thái đơn hàng (PENDING/CONFIRMED/PROCESSING/SHIPPED/DELIVERED/CANCELLED/RETURNED)';
COMMENT ON COLUMN orders.payment_method IS 'Phương thức thanh toán (CASH/CREDIT_CARD/DEBIT_CARD/BANK_TRANSFER/E_WALLET/INSTALLMENT)';
COMMENT ON COLUMN orders.payment_status IS 'Trạng thái thanh toán (PENDING/PAID/PARTIAL_PAID/FAILED/REFUNDED)';
COMMENT ON COLUMN orders.shipping_address IS 'Địa chỉ giao hàng';
COMMENT ON COLUMN orders.notes IS 'Ghi chú về đơn hàng';
COMMENT ON COLUMN orders.sales_person_id IS 'ID nhân viên bán hàng';
COMMENT ON COLUMN orders.delivered_at IS 'Thời gian giao hàng';

COMMENT ON TABLE order_items IS 'Bảng chi tiết từng sản phẩm trong đơn hàng';
COMMENT ON COLUMN order_items.id IS 'ID duy nhất của order item';
COMMENT ON COLUMN order_items.order_id IS 'ID đơn hàng';
COMMENT ON COLUMN order_items.product_id IS 'ID sản phẩm';
COMMENT ON COLUMN order_items.quantity IS 'Số lượng sản phẩm';
COMMENT ON COLUMN order_items.unit_price IS 'Đơn giá sản phẩm';
COMMENT ON COLUMN order_items.total_price IS 'Tổng tiền cho sản phẩm này';
COMMENT ON COLUMN order_items.discount_amount IS 'Số tiền giảm giá cho sản phẩm này';

-- =====================================================
-- 5. BẢNG QUẢN LÝ THANH TOÁN
-- =====================================================

COMMENT ON TABLE payments IS 'Bảng quản lý các giao dịch thanh toán';
COMMENT ON COLUMN payments.id IS 'ID duy nhất của payment';
COMMENT ON COLUMN payments.payment_number IS 'Mã giao dịch thanh toán duy nhất';
COMMENT ON COLUMN payments.order_id IS 'ID đơn hàng liên quan';
COMMENT ON COLUMN payments.customer_id IS 'ID khách hàng thanh toán';
COMMENT ON COLUMN payments.amount IS 'Số tiền thanh toán';
COMMENT ON COLUMN payments.method IS 'Phương thức thanh toán (CASH/CREDIT_CARD/DEBIT_CARD/BANK_TRANSFER/E_WALLET/QR_CODE/INSTALLMENT/CRYPTO/CHECK)';
COMMENT ON COLUMN payments.status IS 'Trạng thái thanh toán (PENDING/PROCESSING/COMPLETED/FAILED/CANCELLED/REFUNDED/PARTIAL_REFUNDED/CHARGEBACK)';
COMMENT ON COLUMN payments.type IS 'Loại thanh toán (FULL_PAYMENT/PARTIAL_PAYMENT/DEPOSIT/INSTALLMENT/REFUND/ADVANCE_PAYMENT)';
COMMENT ON COLUMN payments.transaction_id IS 'Mã giao dịch từ cổng thanh toán';
COMMENT ON COLUMN payments.reference_number IS 'Số tham chiếu';
COMMENT ON COLUMN payments.card_last_four_digits IS '4 số cuối thẻ';
COMMENT ON COLUMN payments.card_type IS 'Loại thẻ (VISA/MASTERCARD/etc.)';
COMMENT ON COLUMN payments.bank_name IS 'Tên ngân hàng';
COMMENT ON COLUMN payments.gateway_response IS 'Phản hồi từ cổng thanh toán';
COMMENT ON COLUMN payments.processed_at IS 'Thời gian xử lý thanh toán';
COMMENT ON COLUMN payments.refunded_at IS 'Thời gian hoàn tiền';
COMMENT ON COLUMN payments.refund_amount IS 'Số tiền hoàn';
COMMENT ON COLUMN payments.refund_reason IS 'Lý do hoàn tiền';
COMMENT ON COLUMN payments.processed_by IS 'ID nhân viên xử lý thanh toán';

-- =====================================================
-- 6. BẢNG QUẢN LÝ BẢO HÀNH
-- =====================================================

COMMENT ON TABLE warranties IS 'Bảng quản lý thông tin bảo hành sản phẩm';
COMMENT ON COLUMN warranties.id IS 'ID duy nhất của warranty';
COMMENT ON COLUMN warranties.warranty_number IS 'Mã bảo hành duy nhất';
COMMENT ON COLUMN warranties.product_id IS 'ID sản phẩm được bảo hành';
COMMENT ON COLUMN warranties.customer_id IS 'ID khách hàng sở hữu bảo hành';
COMMENT ON COLUMN warranties.order_id IS 'ID đơn hàng mua sản phẩm';
COMMENT ON COLUMN warranties.purchase_date IS 'Ngày mua sản phẩm';
COMMENT ON COLUMN warranties.warranty_start_date IS 'Ngày bắt đầu bảo hành';
COMMENT ON COLUMN warranties.warranty_end_date IS 'Ngày kết thúc bảo hành';
COMMENT ON COLUMN warranties.warranty_period_months IS 'Thời hạn bảo hành (tháng)';
COMMENT ON COLUMN warranties.status IS 'Trạng thái bảo hành (ACTIVE/EXPIRED/CLAIMED/VOIDED/TRANSFERRED)';
COMMENT ON COLUMN warranties.type IS 'Loại bảo hành (MANUFACTURER/EXTENDED/STORE/PREMIUM)';
COMMENT ON COLUMN warranties.warranty_terms IS 'Điều khoản bảo hành';
COMMENT ON COLUMN warranties.serial_number IS 'Số serial sản phẩm';
COMMENT ON COLUMN warranties.imei IS 'Số IMEI (nếu là điện thoại)';
COMMENT ON COLUMN warranties.issued_by IS 'ID nhân viên phát hành bảo hành';

COMMENT ON TABLE warranty_claims IS 'Bảng quản lý khiếu nại bảo hành';
COMMENT ON COLUMN warranty_claims.id IS 'ID duy nhất của claim';
COMMENT ON COLUMN warranty_claims.claim_number IS 'Mã khiếu nại duy nhất';
COMMENT ON COLUMN warranty_claims.warranty_id IS 'ID bảo hành liên quan';
COMMENT ON COLUMN warranty_claims.customer_id IS 'ID khách hàng khiếu nại';
COMMENT ON COLUMN warranty_claims.issue_description IS 'Mô tả vấn đề';
COMMENT ON COLUMN warranty_claims.detailed_description IS 'Mô tả chi tiết vấn đề';
COMMENT ON COLUMN warranty_claims.status IS 'Trạng thái khiếu nại (SUBMITTED/UNDER_REVIEW/APPROVED/IN_PROGRESS/COMPLETED/REJECTED/CANCELLED/ON_HOLD)';
COMMENT ON COLUMN warranty_claims.type IS 'Loại khiếu nại (REPAIR/REPLACEMENT/REFUND/PARTS_REPLACEMENT/SOFTWARE_ISSUE/HARDWARE_ISSUE)';
COMMENT ON COLUMN warranty_claims.priority IS 'Mức độ ưu tiên (LOW/MEDIUM/HIGH/URGENT)';
COMMENT ON COLUMN warranty_claims.estimated_cost IS 'Chi phí ước tính';
COMMENT ON COLUMN warranty_claims.actual_cost IS 'Chi phí thực tế';
COMMENT ON COLUMN warranty_claims.resolution IS 'Giải pháp xử lý';
COMMENT ON COLUMN warranty_claims.technician_notes IS 'Ghi chú của kỹ thuật viên';
COMMENT ON COLUMN warranty_claims.submitted_at IS 'Thời gian gửi khiếu nại';
COMMENT ON COLUMN warranty_claims.reviewed_at IS 'Thời gian xem xét';
COMMENT ON COLUMN warranty_claims.approved_at IS 'Thời gian phê duyệt';
COMMENT ON COLUMN warranty_claims.completed_at IS 'Thời gian hoàn thành';
COMMENT ON COLUMN warranty_claims.rejected_at IS 'Thời gian từ chối';
COMMENT ON COLUMN warranty_claims.rejection_reason IS 'Lý do từ chối';
COMMENT ON COLUMN warranty_claims.submitted_by IS 'ID người gửi khiếu nại';
COMMENT ON COLUMN warranty_claims.reviewed_by IS 'ID người xem xét';
COMMENT ON COLUMN warranty_claims.assigned_technician IS 'ID kỹ thuật viên được giao';

-- =====================================================
-- 7. BẢNG QUẢN LÝ MARKETING
-- =====================================================

COMMENT ON TABLE marketing_campaigns IS 'Bảng quản lý các chiến dịch marketing';
COMMENT ON COLUMN marketing_campaigns.id IS 'ID duy nhất của campaign';
COMMENT ON COLUMN marketing_campaigns.name IS 'Tên chiến dịch';
COMMENT ON COLUMN marketing_campaigns.description IS 'Mô tả chiến dịch';
COMMENT ON COLUMN marketing_campaigns.type IS 'Loại chiến dịch (EMAIL/SMS/PUSH_NOTIFICATION/BIRTHDAY_PROMOTION/LOYALTY_REWARD/NEW_PRODUCT/SEASONAL_SALE/WINBACK)';
COMMENT ON COLUMN marketing_campaigns.status IS 'Trạng thái chiến dịch (DRAFT/SCHEDULED/RUNNING/COMPLETED/PAUSED/CANCELLED)';
COMMENT ON COLUMN marketing_campaigns.start_date IS 'Ngày bắt đầu chiến dịch';
COMMENT ON COLUMN marketing_campaigns.end_date IS 'Ngày kết thúc chiến dịch';
COMMENT ON COLUMN marketing_campaigns.content IS 'Nội dung chiến dịch';
COMMENT ON COLUMN marketing_campaigns.discount_code IS 'Mã giảm giá (nếu có)';
COMMENT ON COLUMN marketing_campaigns.discount_percentage IS 'Phần trăm giảm giá';
COMMENT ON COLUMN marketing_campaigns.target_age_min IS 'Độ tuổi tối thiểu của đối tượng mục tiêu';
COMMENT ON COLUMN marketing_campaigns.target_age_max IS 'Độ tuổi tối đa của đối tượng mục tiêu';
COMMENT ON COLUMN marketing_campaigns.target_gender IS 'Giới tính đối tượng mục tiêu';
COMMENT ON COLUMN marketing_campaigns.target_tier IS 'Cấp độ khách hàng mục tiêu';
COMMENT ON COLUMN marketing_campaigns.sent_count IS 'Số lượng đã gửi';
COMMENT ON COLUMN marketing_campaigns.open_count IS 'Số lượng đã mở';
COMMENT ON COLUMN marketing_campaigns.click_count IS 'Số lượng đã click';
COMMENT ON COLUMN marketing_campaigns.created_by IS 'ID người tạo chiến dịch';



-- =====================================================
-- END OF SCHEMA
-- =====================================================
