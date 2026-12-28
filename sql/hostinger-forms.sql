-- Run ONCE manually inside the dedicated Hostinger database, after confirming
-- the chosen plan, jurisdiction and backup. Never run this against a clinical DB.
-- MySQL/MariaDB, utf8mb4 + InnoDB. No data migration or credential is embedded.
-- Shared non-clinical CRM identity. A normalized email is a correspondence
-- address, not proof of identity. Never link assessment responses to this table.
CREATE TABLE IF NOT EXISTS iv_crm_people (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL UNIQUE,
  created_at DATETIME(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS iv_contact_requests (
  id CHAR(36) PRIMARY KEY,
  brand VARCHAR(32) CHARACTER SET ascii NOT NULL,
  person_id CHAR(36) NOT NULL,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(40) NULL,
  country VARCHAR(80) NULL,
  role VARCHAR(120) NULL,
  interest VARCHAR(80) NOT NULL,
  message TEXT NOT NULL,
  notice_version VARCHAR(32) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS iv_newsletter_subscribers (
  id CHAR(36) PRIMARY KEY,
  brand VARCHAR(32) CHARACTER SET ascii NOT NULL,
  person_id CHAR(36) NOT NULL,
  email VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  source VARCHAR(80) NOT NULL,
  locale ENUM('en','fr','ar') NULL,
  consent_version VARCHAR(32) NOT NULL,
  consent_at DATETIME(3) NOT NULL,
  status ENUM('subscribed','unsubscribed') NOT NULL,
  unsubscribed_at DATETIME(3) NULL,
  UNIQUE KEY iv_newsletter_brand_email(brand,email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
-- Append-only request evidence, including requests to renew previously
-- withdrawn consent. Not a campaign audience; use active memberships only.
CREATE TABLE IF NOT EXISTS iv_newsletter_consent_requests (
  id CHAR(36) PRIMARY KEY,
  brand VARCHAR(32) CHARACTER SET ascii NOT NULL,
  person_id CHAR(36) NOT NULL,
  source VARCHAR(80) NOT NULL,
  locale ENUM('en','fr','ar') NOT NULL,
  consent_version VARCHAR(32) NOT NULL,
  requested_at DATETIME(3) NOT NULL,
  INDEX iv_newsletter_request_brand_time(brand,requested_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS iv_om_demo_requests (
  id CHAR(36) PRIMARY KEY,
  brand VARCHAR(32) CHARACTER SET ascii NOT NULL,
  person_id CHAR(36) NOT NULL,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  organization VARCHAR(200) NOT NULL,
  sector ENUM('corporate','government','university','individual') NOT NULL,
  message TEXT NULL,
  notice_version VARCHAR(32) NOT NULL,
  source VARCHAR(80) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  INDEX iv_om_demo_brand_created(brand,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS iv_affiliate_referrers (
  id CHAR(36) PRIMARY KEY,
  brand VARCHAR(32) CHARACTER SET ascii NOT NULL,
  person_id CHAR(36) NOT NULL,
  name VARCHAR(100) NULL,
  email VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  code VARCHAR(80) NOT NULL UNIQUE,
  notice_version VARCHAR(32) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS iv_affiliate_apply_sessions (
  id CHAR(36) PRIMARY KEY,
  brand VARCHAR(32) CHARACTER SET ascii NOT NULL,
  person_id CHAR(36) NOT NULL,
  email VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  consent_version VARCHAR(32) NOT NULL,
  confirmed_at DATETIME(3) NULL,
  submitted_at DATETIME(3) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS iv_affiliate_applications (
  id CHAR(36) PRIMARY KEY,
  brand VARCHAR(32) CHARACTER SET ascii NOT NULL,
  person_id CHAR(36) NOT NULL,
  session_id CHAR(36) NULL UNIQUE,
  reference_code VARCHAR(40) NOT NULL UNIQUE,
  email VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(40) NULL,
  country VARCHAR(80) NOT NULL,
  profession VARCHAR(120) NOT NULL,
  credentials TEXT NOT NULL,
  fields VARCHAR(300) NOT NULL,
  message TEXT NULL,
  referral_code VARCHAR(80) NULL,
  screening JSON NOT NULL,
  screening_outcome ENUM('eligible','conditional','not_eligible','unknown') NOT NULL,
  referees JSON NOT NULL,
  consent_version VARCHAR(32) NOT NULL,
  consent_at DATETIME(3) NOT NULL,
  status ENUM('new','in_review','interview','accepted','declined') NOT NULL DEFAULT 'new',
  status_note VARCHAR(1000) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX iv_apps_status_created(status,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS iv_admin_sessions (
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  expires_at DATETIME(3) NOT NULL,
  credential_version CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS iv_form_rate_limits (
  scope VARCHAR(64) CHARACTER SET ascii NOT NULL,
  key_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  bucket BIGINT NOT NULL,
  attempts INT UNSIGNED NOT NULL,
  PRIMARY KEY(scope,key_hash,bucket)
) ENGINE=InnoDB;
