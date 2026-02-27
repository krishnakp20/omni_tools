-- Migration: Add OAuth credentials to clients table
-- Run this to add client-specific OAuth configuration

USE lead_managements;

-- Add OAuth credential fields to clients table
ALTER TABLE clients
ADD COLUMN facebook_app_id VARCHAR(255) NULL AFTER subscription_tier,
ADD COLUMN facebook_app_secret VARCHAR(500) NULL AFTER facebook_app_id,
ADD COLUMN instagram_app_id VARCHAR(255) NULL AFTER facebook_app_secret,
ADD COLUMN instagram_app_secret VARCHAR(500) NULL AFTER instagram_app_id,
ADD COLUMN google_client_id VARCHAR(255) NULL AFTER instagram_app_secret,
ADD COLUMN google_client_secret VARCHAR(500) NULL AFTER google_client_id,
ADD COLUMN google_developer_token VARCHAR(500) NULL AFTER google_client_secret,
ADD INDEX idx_facebook_app_id (facebook_app_id);
