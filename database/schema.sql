-- Multi-Tenant Lead Management System Database Schema
-- MySQL 8.0+

-- Create database
CREATE DATABASE IF NOT EXISTS lead_managements CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lead_managements;

-- Users table (for authentication)
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    client_id INT NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin', 'client_user') DEFAULT 'client_user',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_client_id (client_id),
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Clients table (multi-tenant)
CREATE TABLE clients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE,
    subscription_tier ENUM('free', 'basic', 'premium', 'enterprise') DEFAULT 'free',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_domain (domain),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Integrations table (OAuth tokens and connection info)
CREATE TABLE integrations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    client_id INT NOT NULL,
    platform ENUM('facebook', 'instagram', 'google_ads') NOT NULL,
    account_id VARCHAR(255) NOT NULL,
    account_name VARCHAR(255),
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    token_expires_at TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_sync_at TIMESTAMP NULL,
    sync_frequency_minutes INT DEFAULT 60,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
    INDEX idx_client_id (client_id),
    INDEX idx_platform (platform),
    INDEX idx_is_active (is_active),
    UNIQUE KEY unique_client_platform_account (client_id, platform, account_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Campaigns table
CREATE TABLE campaigns (
    id INT PRIMARY KEY AUTO_INCREMENT,
    client_id INT NOT NULL,
    integration_id INT NOT NULL,
    platform_campaign_id VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    platform ENUM('facebook', 'instagram', 'google_ads') NOT NULL,
    status VARCHAR(50),
    start_date DATE,
    end_date DATE,
    budget DECIMAL(15, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
    FOREIGN KEY (integration_id) REFERENCES integrations(id) ON DELETE CASCADE,
    INDEX idx_client_id (client_id),
    INDEX idx_integration_id (integration_id),
    INDEX idx_platform (platform),
    INDEX idx_platform_campaign_id (platform_campaign_id),
    UNIQUE KEY unique_client_platform_campaign (client_id, platform, platform_campaign_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Leads table (unified lead storage)
CREATE TABLE leads (
    id INT PRIMARY KEY AUTO_INCREMENT,
    client_id INT NOT NULL,
    integration_id INT NOT NULL,
    campaign_id INT,
    platform ENUM('facebook', 'instagram', 'google_ads') NOT NULL,
    platform_lead_id VARCHAR(255),
    -- Standardized fields
    name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    source VARCHAR(255),
    campaign_name VARCHAR(255),
    ad_set VARCHAR(255),
    keyword VARCHAR(255),
    -- Raw data from platform (JSON)
    raw_data JSON,
    -- Lead metadata
    lead_created_time TIMESTAMP NOT NULL,
    status ENUM('new', 'contacted', 'qualified', 'converted', 'lost') DEFAULT 'new',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
    FOREIGN KEY (integration_id) REFERENCES integrations(id) ON DELETE CASCADE,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,
    INDEX idx_client_id (client_id),
    INDEX idx_integration_id (integration_id),
    INDEX idx_campaign_id (campaign_id),
    INDEX idx_platform (platform),
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_lead_created_time (lead_created_time),
    INDEX idx_status (status),
    INDEX idx_platform_lead_id (platform_lead_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Field mappings table (client-specific field mapping)
CREATE TABLE field_mappings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    client_id INT NOT NULL,
    platform ENUM('facebook', 'instagram', 'google_ads') NOT NULL,
    platform_field VARCHAR(255) NOT NULL,
    system_field VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
    INDEX idx_client_id (client_id),
    INDEX idx_platform (platform),
    UNIQUE KEY unique_client_platform_field (client_id, platform, platform_field)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit logs table
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    client_id INT NOT NULL,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id INT,
    details JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_client_id (client_id),
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_resource_type (resource_type),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Refresh tokens table
CREATE TABLE refresh_tokens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    token VARCHAR(500) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_token (token(255)),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default super admin client
INSERT INTO clients (id, name, domain, subscription_tier, is_active) 
VALUES (1, 'Super Admin', 'admin', 'enterprise', TRUE);

-- Insert default super admin user (password: Admin@123 - change in production!)
-- Password hash for 'Admin@123' using bcrypt (12 rounds)
INSERT INTO users (client_id, email, password_hash, full_name, role, is_active)
VALUES (1, 'admin@leadmanagement.com', '$2b$12$qGyt9O9Bh9EQx2Za723oxOT.D3IQfHP.EHagLHGascU/vZqGU2a5O', 'Super Admin', 'super_admin', TRUE);
