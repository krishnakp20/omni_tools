-- Update super admin password hash
-- Password: Admin@123
-- Run this if you already have the database set up

USE lead_managements;

UPDATE users 
SET password_hash = '$2b$12$qGyt9O9Bh9EQx2Za723oxOT.D3IQfHP.EHagLHGascU/vZqGU2a5O'
WHERE email = 'admin@leadmanagement.com' AND role = 'super_admin';
