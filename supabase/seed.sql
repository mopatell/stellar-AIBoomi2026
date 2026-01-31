-- Seed Data for AI Agent Control Dashboard
-- Run this AFTER schema.sql

-- ===========================================
-- SAMPLE AGENTS
-- ===========================================
INSERT INTO agents (id, name, type, status, github_username, metadata) VALUES
  ('a1111111-1111-1111-1111-111111111111', 'Claude-Frontend', 'claude', 'working', 'claude-frontend-bot', '{"model": "claude-3-opus", "focus": "React components"}'),
  ('a2222222-2222-2222-2222-222222222222', 'Claude-Backend', 'claude', 'idle', 'claude-backend-bot', '{"model": "claude-3-opus", "focus": "API routes"}'),
  ('a3333333-3333-3333-3333-333333333333', 'Claude-DevOps', 'claude', 'paused', 'claude-devops-bot', '{"model": "claude-3-sonnet", "focus": "Infrastructure"}');

-- ===========================================
-- SAMPLE TASKS
-- ===========================================
INSERT INTO tasks (id, agent_id, title, description, status, branch, repo) VALUES
  ('b1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'Build dashboard UI', 'Create the main dashboard with agent cards and activity feed', 'in_progress', 'feature/dashboard-ui', 'acme/ai-boomi'),
  ('b2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'Add dark mode toggle', 'Implement theme switching functionality', 'pending', 'feature/dark-mode', 'acme/ai-boomi'),
  ('b3333333-3333-3333-3333-333333333333', 'a2222222-2222-2222-2222-222222222222', 'Create agents API', 'Build CRUD endpoints for agent management', 'completed', 'feature/agents-api', 'acme/ai-boomi'),
  ('b4444444-4444-4444-4444-444444444444', 'a3333333-3333-3333-3333-333333333333', 'Set up CI/CD pipeline', 'Configure GitHub Actions for deployment', 'pending', 'feature/ci-cd', 'acme/ai-boomi');

-- Update completed task timestamp
UPDATE tasks SET completed_at = now() - interval '2 hours' WHERE id = 'b3333333-3333-3333-3333-333333333333';

-- ===========================================
-- SAMPLE COMMITS
-- ===========================================
INSERT INTO commits (id, agent_id, task_id, sha, message, repo, branch, files_changed, additions, deletions, committed_at) VALUES
  ('c1111111-1111-1111-1111-111111111111', 'a2222222-2222-2222-2222-222222222222', 'b3333333-3333-3333-3333-333333333333', 'abc1234', 'feat: add GET /api/agents endpoint', 'acme/ai-boomi', 'feature/agents-api', 2, 45, 0, now() - interval '3 hours'),
  ('c2222222-2222-2222-2222-222222222222', 'a2222222-2222-2222-2222-222222222222', 'b3333333-3333-3333-3333-333333333333', 'def5678', 'feat: add POST /api/agents endpoint', 'acme/ai-boomi', 'feature/agents-api', 2, 38, 2, now() - interval '2 hours 30 minutes'),
  ('c3333333-3333-3333-3333-333333333333', 'a1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'abc9012', 'feat: create AgentCard component', 'acme/ai-boomi', 'feature/dashboard-ui', 3, 89, 0, now() - interval '1 hour'),
  ('c4444444-4444-4444-4444-444444444444', 'a1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'def3456', 'feat: add dashboard layout and navigation', 'acme/ai-boomi', 'feature/dashboard-ui', 5, 156, 12, now() - interval '30 minutes');

-- ===========================================
-- SAMPLE FILES
-- ===========================================
INSERT INTO files (commit_id, filename, status, additions, deletions) VALUES
  ('c1111111-1111-1111-1111-111111111111', 'src/app/api/agents/route.ts', 'added', 40, 0),
  ('c1111111-1111-1111-1111-111111111111', 'src/lib/types.ts', 'modified', 5, 0),
  ('c2222222-2222-2222-2222-222222222222', 'src/app/api/agents/route.ts', 'modified', 35, 2),
  ('c2222222-2222-2222-2222-222222222222', 'src/lib/types.ts', 'modified', 3, 0),
  ('c3333333-3333-3333-3333-333333333333', 'src/components/agent-card.tsx', 'added', 75, 0),
  ('c3333333-3333-3333-3333-333333333333', 'src/components/ui/card.tsx', 'added', 10, 0),
  ('c3333333-3333-3333-3333-333333333333', 'src/components/ui/badge.tsx', 'added', 4, 0),
  ('c4444444-4444-4444-4444-444444444444', 'src/app/layout.tsx', 'modified', 45, 12),
  ('c4444444-4444-4444-4444-444444444444', 'src/app/page.tsx', 'modified', 60, 0),
  ('c4444444-4444-4444-4444-444444444444', 'src/components/nav.tsx', 'added', 35, 0),
  ('c4444444-4444-4444-4444-444444444444', 'src/app/globals.css', 'modified', 12, 0),
  ('c4444444-4444-4444-4444-444444444444', 'src/components/stats-overview.tsx', 'added', 4, 0);

-- ===========================================
-- SAMPLE ACTIVITY
-- ===========================================
INSERT INTO activity (agent_id, event_type, title, metadata, created_at) VALUES
  ('a1111111-1111-1111-1111-111111111111', 'agent_created', 'Agent "Claude-Frontend" registered', '{"agent_name": "Claude-Frontend"}', now() - interval '1 day'),
  ('a2222222-2222-2222-2222-222222222222', 'agent_created', 'Agent "Claude-Backend" registered', '{"agent_name": "Claude-Backend"}', now() - interval '1 day'),
  ('a3333333-3333-3333-3333-333333333333', 'agent_created', 'Agent "Claude-DevOps" registered', '{"agent_name": "Claude-DevOps"}', now() - interval '1 day'),
  ('a2222222-2222-2222-2222-222222222222', 'task_assigned', 'Task "Create agents API" assigned to Claude-Backend', '{"task_id": "b3333333-3333-3333-3333-333333333333"}', now() - interval '4 hours'),
  ('a2222222-2222-2222-2222-222222222222', 'commit', 'Commit: feat: add GET /api/agents endpoint', '{"sha": "abc1234", "files_changed": 2}', now() - interval '3 hours'),
  ('a2222222-2222-2222-2222-222222222222', 'commit', 'Commit: feat: add POST /api/agents endpoint', '{"sha": "def5678", "files_changed": 2}', now() - interval '2 hours 30 minutes'),
  ('a2222222-2222-2222-2222-222222222222', 'task_completed', 'Task "Create agents API" completed', '{"task_id": "b3333333-3333-3333-3333-333333333333"}', now() - interval '2 hours'),
  ('a1111111-1111-1111-1111-111111111111', 'task_assigned', 'Task "Build dashboard UI" assigned to Claude-Frontend', '{"task_id": "b1111111-1111-1111-1111-111111111111"}', now() - interval '1 hour 30 minutes'),
  ('a1111111-1111-1111-1111-111111111111', 'commit', 'Commit: feat: create AgentCard component', '{"sha": "abc9012", "files_changed": 3}', now() - interval '1 hour'),
  ('a1111111-1111-1111-1111-111111111111', 'commit', 'Commit: feat: add dashboard layout and navigation', '{"sha": "def3456", "files_changed": 5}', now() - interval '30 minutes');
