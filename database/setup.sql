-- ============================================================
--  CODEBOT DATABASE SETUP
--  Run this in MySQL Workbench or MySQL CLI:
--  mysql -u root -p < setup.sql
-- ============================================================

CREATE DATABASE chatbot2;
USE chatbot2;

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(255) NOT NULL,
    email      VARCHAR(255) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL
);

-- CHAT MESSAGES TABLE
CREATE TABLE IF NOT EXISTS chat_messages (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT,
    user_message TEXT,
    bot_reply    TEXT,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- USER PROCESS TABLE (for progress tracking)
CREATE TABLE IF NOT EXISTS user_process (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNIQUE,
    current_topic   VARCHAR(255),
    progress_step   INT DEFAULT 0,
    last_question   TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Confirm
SELECT 'Database setup complete! Tables created: users, chat_messages, user_process' AS Status;
