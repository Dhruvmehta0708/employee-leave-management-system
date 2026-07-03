-- Employee Leave Management System - Database Schema
-- Run this file to create the database and tables

CREATE DATABASE IF NOT EXISTS leave_management;
USE leave_management;

CREATE TABLE employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  department VARCHAR(100),
  role ENUM('employee', 'manager') DEFAULT 'employee',
  manager_id INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (manager_id) REFERENCES employees(id)
);

CREATE TABLE leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  leave_type ENUM('sick', 'casual', 'earned', 'unpaid') NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  manager_comments TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id),
  INDEX idx_employee_status (employee_id, status)
);

-- Sample seed data for quick testing
-- Password for both is "Password123" (bcrypt hash generated separately, see README)
-- INSERT INTO employees (name, email, password, department, role) VALUES
-- ('Manager One', 'manager@test.com', '<bcrypt_hash>', 'Engineering', 'manager'),
-- ('Employee One', 'employee@test.com', '<bcrypt_hash>', 'Engineering', 'employee');
