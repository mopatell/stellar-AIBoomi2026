-- AI Agent Control Dashboard Schema
-- Run this in your Supabase SQL Editor

-- ===========================================
-- AGENTS TABLE
-- ===========================================
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'claude',
  status TEXT NOT NULL DEFAULT 'idle',
  github_username TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for filtering by status
CREATE INDEX idx_agents_status ON agents(status);

-- ===========================================
-- TASKS TABLE
-- ===========================================
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES agents(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  branch TEXT,
  repo TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- Indexes for common queries
CREATE INDEX idx_tasks_agent_id ON tasks(agent_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_branch ON tasks(branch);

-- ===========================================
-- COMMITS TABLE
-- ===========================================
CREATE TABLE commits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES agents(id) ON DELETE SET NULL,
  task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
  sha TEXT NOT NULL UNIQUE,
  message TEXT,
  repo TEXT NOT NULL,
  branch TEXT,
  files_changed INTEGER DEFAULT 0,
  additions INTEGER DEFAULT 0,
  deletions INTEGER DEFAULT 0,
  committed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for common queries
CREATE INDEX idx_commits_agent_id ON commits(agent_id);
CREATE INDEX idx_commits_task_id ON commits(task_id);
CREATE INDEX idx_commits_repo ON commits(repo);
CREATE INDEX idx_commits_branch ON commits(branch);

-- ===========================================
-- FILES TABLE
-- ===========================================
CREATE TABLE files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  commit_id UUID REFERENCES commits(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  status TEXT,
  additions INTEGER DEFAULT 0,
  deletions INTEGER DEFAULT 0
);

-- Index for looking up files by commit
CREATE INDEX idx_files_commit_id ON files(commit_id);

-- ===========================================
-- ACTIVITY TABLE
-- ===========================================
CREATE TABLE activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for timeline queries
CREATE INDEX idx_activity_agent_id ON activity(agent_id);
CREATE INDEX idx_activity_event_type ON activity(event_type);
CREATE INDEX idx_activity_created_at ON activity(created_at DESC);

-- ===========================================
-- HELPER FUNCTION: Update updated_at
-- ===========================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for agents table
CREATE TRIGGER agents_updated_at
  BEFORE UPDATE ON agents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
