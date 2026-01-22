-- Migration: Create todos table
-- Created: 2024-01-19

CREATE TABLE IF NOT EXISTS todos (
  id SERIAL PRIMARY KEY,
  content VARCHAR(255) NOT NULL,
  "isCompleted" BOOLEAN NOT NULL DEFAULT false
);
