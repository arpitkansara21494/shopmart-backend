-- Add admin user with simple credentials
USE shopsmart;

-- Insert simple admin user
INSERT INTO users (name, email, password, created_at) VALUES 
('Admin', 'admin', 'admin', NOW())
ON DUPLICATE KEY UPDATE 
name = 'Admin',
password = 'admin';

-- Verify the user was added
SELECT * FROM users WHERE email = 'admin';