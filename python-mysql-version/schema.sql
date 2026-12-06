-- Agri Secure MySQL Database Schema
-- Run in MySQL Workbench or CLI: mysql -u root -p < schema.sql

CREATE DATABASE IF NOT EXISTS agri_secure CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agri_secure;

-- 1. Separate Auth Table: Farmers
CREATE TABLE IF NOT EXISTS farmers (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  mobile VARCHAR(15) NOT NULL UNIQUE,
  village VARCHAR(120) NOT NULL,
  district VARCHAR(120) NOT NULL,
  state VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Separate Auth Table: Manufacturers / Sellers
CREATE TABLE IF NOT EXISTS manufacturers (
  id VARCHAR(64) PRIMARY KEY,
  email VARCHAR(180) NOT NULL UNIQUE,
  business_name VARCHAR(200) NOT NULL,
  owner_name VARCHAR(150) NOT NULL,
  gst_number VARCHAR(20) NOT NULL,
  license_number VARCHAR(80) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address VARCHAR(255) NOT NULL,
  state VARCHAR(120) NOT NULL,
  district VARCHAR(120) NOT NULL,
  status ENUM('Pending', 'Approved', 'Blocked') NOT NULL DEFAULT 'Pending',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Separate Auth Table: Government Officials (No Public Sign-Up)
CREATE TABLE IF NOT EXISTS government_officials (
  id VARCHAR(64) PRIMARY KEY,
  official_id VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  designation VARCHAR(150) NOT NULL,
  department VARCHAR(200) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Products Registry
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(64) PRIMARY KEY,
  manufacturer_id VARCHAR(64) NOT NULL,
  name VARCHAR(200) NOT NULL,
  type ENUM('seed', 'pesticide', 'fertilizer') NOT NULL,
  company VARCHAR(200) NOT NULL,
  batch_number VARCHAR(80) NOT NULL,
  mfg_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  dosage VARCHAR(255) NOT NULL,
  suitable_soils VARCHAR(120) NOT NULL,
  suitable_seasons VARCHAR(120) NOT NULL,
  target_diseases VARCHAR(255) NOT NULL,
  is_recalled TINYINT(1) NOT NULL DEFAULT 0,
  recall_reason VARCHAR(255) NULL,
  recalled_by ENUM('manufacturer', 'government') NULL,
  recalled_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_manufacturer FOREIGN KEY (manufacturer_id) REFERENCES manufacturers(id) ON DELETE CASCADE
);

-- 5. Dual-QR & One-Time Scratch Packets
CREATE TABLE IF NOT EXISTS packets (
  id VARCHAR(80) PRIMARY KEY,
  product_id VARCHAR(64) NOT NULL,
  batch_number VARCHAR(80) NOT NULL,
  serial_number INT NOT NULL,
  outer_qr_payload TEXT NOT NULL,
  scratch_code VARCHAR(16) NOT NULL UNIQUE,
  status ENUM('unused', 'used') NOT NULL DEFAULT 'unused',
  redeemed_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_packets_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 6. Farmer Fake Reports & Enforcement Pipeline
CREATE TABLE IF NOT EXISTS fake_reports (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) NULL,
  product_name VARCHAR(200) NOT NULL,
  batch_number VARCHAR(80) NULL,
  seller_shop_name VARCHAR(200) NOT NULL,
  state VARCHAR(120) NOT NULL,
  district VARCHAR(120) NOT NULL,
  reason ENUM('ALREADY_USED', 'INVALID_CODE', 'INVALID_QR', 'SUSPICIOUS_SELLER') NOT NULL,
  note TEXT NULL,
  case_status ENUM('Reported', 'Field Inspection', 'Lab Analysis', 'Resolved') NOT NULL DEFAULT 'Reported',
  sample_id VARCHAR(64) NULL,
  inspector_note TEXT NULL,
  reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Farmer Scan History
CREATE TABLE IF NOT EXISTS scan_history (
  id VARCHAR(64) PRIMARY KEY,
  farmer_id VARCHAR(64) NOT NULL,
  product_id VARCHAR(64) NULL,
  product_name VARCHAR(200) NOT NULL,
  company VARCHAR(200) NULL,
  batch_number VARCHAR(80) NULL,
  scratch_code_entered VARCHAR(20) NULL,
  outcome ENUM('GENUINE', 'FAKE_ALREADY_USED', 'FAKE_INVALID_CODE', 'POSSIBLY_FAKE_QR') NOT NULL,
  is_expired TINYINT(1) NOT NULL DEFAULT 0,
  is_seller_blocked TINYINT(1) NOT NULL DEFAULT 0,
  is_recalled TINYINT(1) NOT NULL DEFAULT 0,
  scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_farmer FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
);

-- 8. Login Lockouts (5 failed attempts -> 1 minute lock)
CREATE TABLE IF NOT EXISTS login_lockouts (
  role VARCHAR(32) PRIMARY KEY,
  attempts INT NOT NULL DEFAULT 0,
  locked_until DATETIME NULL
);
