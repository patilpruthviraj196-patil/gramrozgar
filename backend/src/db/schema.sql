-- GramRozgar Database Schema
-- MySQL 8.0+

CREATE DATABASE IF NOT EXISTS gramrozgar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gramrozgar;

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('farmer','worker','team_leader','admin') NOT NULL DEFAULT 'worker',
  village VARCHAR(100),
  district VARCHAR(100),
  state VARCHAR(100) DEFAULT 'Maharashtra',
  language ENUM('en','hi','mr') DEFAULT 'mr',
  profile_photo VARCHAR(255),
  is_active TINYINT(1) DEFAULT 1,
  is_verified TINYINT(1) DEFAULT 0,
  last_login DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone),
  INDEX idx_role (role),
  INDEX idx_village (village),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: worker_profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS worker_profiles (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  age TINYINT UNSIGNED,
  gender ENUM('male','female','other') DEFAULT 'male',
  experience_years TINYINT UNSIGNED DEFAULT 0,
  skill_category ENUM(
    'harvesting','sugarcane_cutting','paddy_planting','irrigation',
    'spraying','animal_care','tractor_helper','loading',
    'dairy_work','construction_helper','general'
  ) NOT NULL DEFAULT 'general',
  secondary_skills JSON,
  daily_wage DECIMAL(8,2) DEFAULT 0,
  availability_status ENUM('available_today','available_tomorrow','busy','out_of_village') DEFAULT 'available_today',
  availability_note VARCHAR(255),
  languages_spoken JSON,
  aadhar_number VARCHAR(12),
  bank_account VARCHAR(18),
  ifsc_code VARCHAR(11),
  avg_rating DECIMAL(3,2) DEFAULT 0.00,
  total_ratings INT UNSIGNED DEFAULT 0,
  total_jobs_completed INT UNSIGNED DEFAULT 0,
  reliability_score DECIMAL(5,2) DEFAULT 100.00,
  attendance_rate DECIMAL(5,2) DEFAULT 100.00,
  completion_rate DECIMAL(5,2) DEFAULT 100.00,
  cancellation_count INT UNSIGNED DEFAULT 0,
  bio TEXT,
  is_team_member TINYINT(1) DEFAULT 0,
  team_id INT UNSIGNED,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_skill (skill_category),
  INDEX idx_availability (availability_status),
  INDEX idx_wage (daily_wage),
  INDEX idx_rating (avg_rating),
  INDEX idx_team_id (team_id)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: farmers
-- ============================================================
CREATE TABLE IF NOT EXISTS farmers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  farm_size_acres DECIMAL(10,2),
  crops JSON,
  land_location VARCHAR(255),
  lat DECIMAL(10,8),
  lng DECIMAL(11,8),
  avg_rating DECIMAL(3,2) DEFAULT 0.00,
  total_ratings INT UNSIGNED DEFAULT 0,
  total_jobs_posted INT UNSIGNED DEFAULT 0,
  payment_reliability_score DECIMAL(5,2) DEFAULT 100.00,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: team_leaders
-- ============================================================
CREATE TABLE IF NOT EXISTS team_leaders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  team_id INT UNSIGNED,
  experience_years TINYINT UNSIGNED DEFAULT 0,
  avg_rating DECIMAL(3,2) DEFAULT 0.00,
  total_ratings INT UNSIGNED DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: teams
-- ============================================================
CREATE TABLE IF NOT EXISTS teams (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  leader_id INT UNSIGNED NOT NULL,
  village VARCHAR(100),
  district VARCHAR(100),
  specialization ENUM(
    'harvesting','sugarcane_cutting','paddy_planting','irrigation',
    'spraying','animal_care','tractor_helper','loading',
    'dairy_work','construction_helper','general','mixed'
  ) DEFAULT 'general',
  description TEXT,
  total_workers INT UNSIGNED DEFAULT 0,
  available_workers INT UNSIGNED DEFAULT 0,
  avg_wage DECIMAL(8,2) DEFAULT 0,
  avg_rating DECIMAL(3,2) DEFAULT 0.00,
  total_ratings INT UNSIGNED DEFAULT 0,
  total_jobs_completed INT UNSIGNED DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_village (village),
  INDEX idx_specialization (specialization),
  INDEX idx_available_workers (available_workers),
  INDEX idx_rating (avg_rating)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: team_members
-- ============================================================
CREATE TABLE IF NOT EXISTS team_members (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

  team_id INT UNSIGNED NOT NULL,
  worker_id INT UNSIGNED NOT NULL, 

  joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_active TINYINT(1) DEFAULT 1,

  UNIQUE KEY unique_team_worker (team_id, worker_id),

  CONSTRAINT fk_team_members_team
    FOREIGN KEY (team_id)
    REFERENCES teams(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  CONSTRAINT fk_team_members_worker
    FOREIGN KEY (worker_id)
    REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  INDEX idx_team_id (team_id),
  INDEX idx_worker_id (worker_id)

) ENGINE=InnoDB;

-- ============================================================
-- TABLE: jobs
-- ============================================================
CREATE TABLE IF NOT EXISTS jobs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  farmer_id INT UNSIGNED NOT NULL,
  title VARCHAR(200) NOT NULL,
  work_type ENUM(
    'harvesting','sugarcane_cutting','paddy_planting','irrigation',
    'spraying','animal_care','tractor_helper','loading',
    'dairy_work','construction_helper','general','mixed'
  ) NOT NULL,
  description TEXT,
  village VARCHAR(100),
  district VARCHAR(100),
  lat DECIMAL(10,8),
  lng DECIMAL(11,8),
  workers_needed INT UNSIGNED DEFAULT 1,
  wage_per_day DECIMAL(8,2) NOT NULL,
  work_date DATE NOT NULL,
  work_time TIME DEFAULT '06:00:00',
  duration_days TINYINT UNSIGNED DEFAULT 1,
  is_emergency TINYINT(1) DEFAULT 0,
  status ENUM('open','in_progress','completed','cancelled') DEFAULT 'open',
  crop_type ENUM('sugarcane','paddy','wheat','cotton','vegetable','fruit','other'),
  season ENUM('kharif','rabi','zaid','year_round') DEFAULT 'kharif',
  requires_team TINYINT(1) DEFAULT 0,
  team_id INT UNSIGNED,
  views_count INT UNSIGNED DEFAULT 0,
  applications_count INT UNSIGNED DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_work_type (work_type),
  INDEX idx_village (village),
  INDEX idx_status (status),
  INDEX idx_work_date (work_date),
  INDEX idx_is_emergency (is_emergency),
  INDEX idx_crop_type (crop_type),
  INDEX idx_wage (wage_per_day)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: bookings
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  job_id INT UNSIGNED NOT NULL,
  farmer_id INT UNSIGNED NOT NULL,
  worker_id INT UNSIGNED,
  team_id INT UNSIGNED,
  booking_type ENUM('individual','team') NOT NULL DEFAULT 'individual',
  status ENUM('pending','accepted','rejected','completed','cancelled') DEFAULT 'pending',
  message TEXT,
  rejection_reason TEXT,
  agreed_wage DECIMAL(8,2),
  payment_status ENUM('pending','paid','partial') DEFAULT 'pending',
  payment_amount DECIMAL(10,2) DEFAULT 0,
  work_date DATE,
  started_at DATETIME,
  completed_at DATETIME,
  farmer_reviewed TINYINT(1) DEFAULT 0,
  worker_reviewed TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (farmer_id) REFERENCES users(id),
  FOREIGN KEY (worker_id) REFERENCES users(id),
  FOREIGN KEY (team_id) REFERENCES teams(id),
  INDEX idx_job_id (job_id),
  INDEX idx_farmer_id (farmer_id),
  INDEX idx_worker_id (worker_id),
  INDEX idx_team_id (team_id),
  INDEX idx_status (status),
  INDEX idx_work_date (work_date)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: ratings
-- ============================================================
CREATE TABLE IF NOT EXISTS ratings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id INT UNSIGNED NOT NULL,
  rater_id INT UNSIGNED NOT NULL,
  ratee_id INT UNSIGNED NOT NULL,
  ratee_type ENUM('worker','farmer','team') NOT NULL,
  rating TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review TEXT,
  punctuality TINYINT UNSIGNED CHECK (punctuality BETWEEN 1 AND 5),
  quality TINYINT UNSIGNED CHECK (quality BETWEEN 1 AND 5),
  communication TINYINT UNSIGNED CHECK (communication BETWEEN 1 AND 5),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_booking_rater (booking_id, rater_id),
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  FOREIGN KEY (rater_id) REFERENCES users(id),
  INDEX idx_ratee_id (ratee_id),
  INDEX idx_ratee_type (ratee_type),
  INDEX idx_rating (rating)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: earnings
-- ============================================================
CREATE TABLE IF NOT EXISTS earnings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  worker_id INT UNSIGNED NOT NULL,
  booking_id INT UNSIGNED,
  amount DECIMAL(10,2) NOT NULL,
  earnings_date DATE NOT NULL,
  payment_method ENUM('cash','upi','bank_transfer','pending') DEFAULT 'pending',
  status ENUM('paid','pending','partial') DEFAULT 'pending',
  notes VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (worker_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  INDEX idx_worker_id (worker_id),
  INDEX idx_earnings_date (earnings_date),
  INDEX idx_status (status)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: availability_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS availability_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  worker_id INT UNSIGNED NOT NULL,
  status ENUM('available_today','available_tomorrow','busy','out_of_village') NOT NULL,
  note VARCHAR(255),
  logged_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (worker_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_worker_id (worker_id),
  INDEX idx_logged_at (logged_at),
  INDEX idx_status (status)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  type ENUM(
    'job_alert','hiring_request','booking_confirmation','emergency_alert',
    'availability_reminder','payment_received','rating_received',
    'complaint','system','general'
  ) DEFAULT 'general',
  reference_id INT UNSIGNED,
  reference_type VARCHAR(50),
  is_read TINYINT(1) DEFAULT 0,
  sent_via_whatsapp TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read),
  INDEX idx_type (type),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: complaints
-- ============================================================
CREATE TABLE IF NOT EXISTS complaints (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  complainant_id INT UNSIGNED NOT NULL,
  accused_id INT UNSIGNED,
  booking_id INT UNSIGNED,
  type ENUM('fraud','fake_worker','fake_farmer','payment_issue','harassment','other') NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  evidence_url VARCHAR(255),
  status ENUM('pending','under_review','resolved','rejected') DEFAULT 'pending',
  admin_notes TEXT,
  resolved_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (complainant_id) REFERENCES users(id),
  FOREIGN KEY (accused_id) REFERENCES users(id),
  INDEX idx_complainant (complainant_id),
  INDEX idx_status (status),
  INDEX idx_type (type)
) ENGINE=InnoDB;

