-- Create database if not exists
CREATE DATABASE IF NOT EXISTS shopsmart;
USE shopsmart;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample admin user
INSERT INTO users (name, email, password) VALUES
('Admin User', 'admin', 'admin')
ON DUPLICATE KEY UPDATE name=name;

-- Additional admin users
INSERT INTO users (name, email, password) VALUES
('Super Admin', 'admin@example.com', 'password123')
ON DUPLICATE KEY UPDATE name=name;

-- Create products table if not exists
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    image VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample products
INSERT INTO products (name, price, description, image) VALUES 
('Leather Wallet', 799.00, 'Premium leather wallet with multiple card slots', '/images/01.jpg'),
('Running Shoes', 1999.00, 'Comfortable running shoes for daily exercise', '/images/02.jpg'),
('Smart Watch', 2499.00, 'Feature-rich smartwatch with health monitoring', '/images/03.jpg')
ON DUPLICATE KEY UPDATE name=name;