CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  active TINYINT(1) NOT NULL DEFAULT 1,
  email_verified_at DATETIME NULL,
  session_epoch INT UNSIGNED NOT NULL DEFAULT 1,
  totp_secret VARCHAR(64) NULL,
  totp_last_step BIGINT UNSIGNED NOT NULL DEFAULT 0,
  recovery_codes TEXT NULL,
  feed_token CHAR(40) NOT NULL UNIQUE,
  theme ENUM('auto','light','dark') NOT NULL DEFAULT 'auto',
  timezone VARCHAR(64) NOT NULL DEFAULT 'Europe/Istanbul',
  currency VARCHAR(4) NOT NULL DEFAULT '₺',
  day_start TINYINT UNSIGNED NOT NULL DEFAULT 7,
  day_end TINYINT UNSIGNED NOT NULL DEFAULT 22,
  water_goal TINYINT UNSIGNED NOT NULL DEFAULT 8,
  leave_allowance DECIMAL(4,1) NOT NULL DEFAULT 14,
  mail_reminders TINYINT(1) NOT NULL DEFAULT 1,
  mail_digest TINYINT(1) NOT NULL DEFAULT 0,
  digest_sent_on DATE NULL,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_tokens (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  type ENUM('remember','reset','verify') NOT NULL,
  selector CHAR(24) NOT NULL UNIQUE,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  KEY (user_id, type),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE throttle (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  bucket CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL,
  KEY (bucket, created_at),
  KEY (created_at)
);

CREATE TABLE audit_log (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  action VARCHAR(60) NOT NULL,
  detail VARCHAR(255) NOT NULL DEFAULT '',
  ip VARCHAR(45) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE settings (
  name VARCHAR(60) PRIMARY KEY,
  value VARCHAR(255) NOT NULL
);

CREATE TABLE holidays (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  name VARCHAR(120) NOT NULL,
  type ENUM('official','religious','special') NOT NULL DEFAULT 'religious',
  half TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY (date, name)
);

CREATE TABLE tasks (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  date DATE NULL,
  priority TINYINT(1) NOT NULL DEFAULT 0,
  category VARCHAR(60) NOT NULL DEFAULT '',
  note TEXT NULL,
  repeat_every ENUM('none','daily','weekday','weekly','monthly','yearly') NOT NULL DEFAULT 'none',
  next_id INT UNSIGNED NULL,
  done TINYINT(1) NOT NULL DEFAULT 0,
  done_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY (user_id, date, done),
  KEY (user_id, done_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  start_time TIME NULL,
  end_date DATE NOT NULL,
  end_time TIME NULL,
  location VARCHAR(190) NOT NULL DEFAULT '',
  note TEXT NULL,
  color CHAR(7) NOT NULL DEFAULT '#e85a0d',
  repeat_every ENUM('none','daily','weekly','monthly','yearly') NOT NULL DEFAULT 'none',
  repeat_until DATE NULL,
  remind_min INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY (user_id, start_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE event_skips (
  event_id INT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  PRIMARY KEY (event_id, date),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE TABLE reminder_log (
  event_id INT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  PRIMARY KEY (event_id, date),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE TABLE checklist (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  scope ENUM('year','quarter','month','remember','week') NOT NULL,
  period VARCHAR(8) NOT NULL,
  area VARCHAR(20) NOT NULL DEFAULT '',
  title VARCHAR(255) NOT NULL,
  done TINYINT(1) NOT NULL DEFAULT 0,
  KEY (user_id, scope, period),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE page_texts (
  user_id INT UNSIGNED NOT NULL,
  page_key VARCHAR(40) NOT NULL,
  body TEXT NOT NULL,
  PRIMARY KEY (user_id, page_key),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE day_entries (
  user_id INT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  notes TEXT NULL,
  win TEXT NULL,
  water TINYINT UNSIGNED NOT NULL DEFAULT 0,
  energy TINYINT UNSIGNED NOT NULL DEFAULT 0,
  mood TINYINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE day_slots (
  user_id INT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  hour TINYINT UNSIGNED NOT NULL,
  body VARCHAR(255) NOT NULL,
  PRIMARY KEY (user_id, date, hour),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE habits (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  name VARCHAR(80) NOT NULL,
  target TINYINT UNSIGNED NOT NULL DEFAULT 7,
  archived TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE habit_logs (
  habit_id INT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  PRIMARY KEY (habit_id, date),
  FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
);

CREATE TABLE transactions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  type ENUM('income','fixed','expense','saving') NOT NULL,
  date DATE NOT NULL,
  title VARCHAR(190) NOT NULL,
  category VARCHAR(60) NOT NULL DEFAULT '',
  amount DECIMAL(12,2) NOT NULL,
  KEY (user_id, date, type),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE budget_limits (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  category VARCHAR(60) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  UNIQUE KEY (user_id, category),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE birthdays (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  month TINYINT UNSIGNED NOT NULL,
  day TINYINT UNSIGNED NOT NULL,
  year SMALLINT UNSIGNED NULL,
  note VARCHAR(255) NOT NULL DEFAULT '',
  KEY (user_id, month, day),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE media (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  type ENUM('book','film','series') NOT NULL DEFAULT 'book',
  title VARCHAR(190) NOT NULL,
  creator VARCHAR(120) NOT NULL DEFAULT '',
  status ENUM('planned','active','done') NOT NULL DEFAULT 'planned',
  rating TINYINT UNSIGNED NOT NULL DEFAULT 0,
  note TEXT NULL,
  finished_on DATE NULL,
  KEY (user_id, type, status),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(190) NOT NULL DEFAULT '',
  body MEDIUMTEXT NULL,
  pinned TINYINT(1) NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY (user_id, pinned, updated_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE leaves (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  note VARCHAR(190) NOT NULL DEFAULT '',
  KEY (user_id, start_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE focus_sessions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  minutes SMALLINT UNSIGNED NOT NULL,
  KEY (user_id, date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO settings VALUES ('registration', '1');

INSERT INTO holidays (date, name, type, half) VALUES
('2027-03-08','Ramazan Bayramı arifesi','official',1),
('2027-03-09','Ramazan Bayramı 1. gün','official',0),
('2027-03-10','Ramazan Bayramı 2. gün','official',0),
('2027-03-11','Ramazan Bayramı 3. gün','official',0),
('2027-05-15','Kurban Bayramı arifesi','official',1),
('2027-05-16','Kurban Bayramı 1. gün','official',0),
('2027-05-17','Kurban Bayramı 2. gün','official',0),
('2027-05-18','Kurban Bayramı 3. gün','official',0),
('2027-05-19','Kurban Bayramı 4. gün','official',0),
('2027-01-04','Miraç Kandili','religious',0),
('2027-01-22','Berat Kandili','religious',0),
('2027-02-08','Ramazan başlangıcı','religious',0),
('2027-03-05','Kadir Gecesi','religious',0),
('2027-06-06','Hicri yılbaşı','religious',0),
('2027-06-15','Aşure Günü','religious',0),
('2027-08-13','Mevlid Kandili','religious',0),
('2027-11-29','Üç ayların başlangıcı','religious',0),
('2027-12-02','Regaib Kandili','religious',0),
('2027-12-24','Miraç Kandili','religious',0);
