<div align="center">

# 🤖 CrewAI

### Delegate coding to AI agents. Control them from WhatsApp.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3FCF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![Claude](https://img.shields.io/badge/Claude-AI-orange?style=for-the-badge)](https://anthropic.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org/)

<br />

[**Watch Demo**](https://www.youtube.com/watch?v=clYxa3KuLmc) · [**View Landing Page**](https://ai-boomi.vercel.app/landing) · [**Report Bug**](https://github.com/mopatell/ai-boomi/issues)

</div>

---

## 🎬 Demo

<div align="center">

[![Watch the Demo](https://img.shields.io/badge/▶_Watch_Demo_on_YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/watch?v=clYxa3KuLmc)

</div>

---

## 📸 Screenshots

<div align="center">

### Landing Page
<img src="./public/screenshots/landing.png" alt="Landing Page" width="800" />

</div>

<details>
<summary><strong>View All Screenshots</strong></summary>

<br />

### Dashboard
*Overview of agents, tasks, and recent activity at a glance*
<img src="./public/screenshots/dashboard.png" alt="Dashboard" width="800" />

### Agents
*Manage your AI coding agents - view status, assign tasks*
<img src="./public/screenshots/agents.png" alt="Agents List" width="800" />

### Tasks
*Track all coding tasks with status, branch info, and merge controls*
<img src="./public/screenshots/tasks.png" alt="Tasks List" width="800" />

### Activity Feed
*Log of all agent actions, commits, and task updates*
<img src="./public/screenshots/activity.png" alt="Activity Feed" width="800" />

### Task Detail
*Deep dive into task progress, commits, and file changes*
<img src="./public/screenshots/task-detail.png" alt="Task Detail" width="800" />

### Agent Detail
*View agent history, assigned tasks, and performance*
<img src="./public/screenshots/agent-detail.png" alt="Agent Detail" width="800" />

### WhatsApp Control

<table>
<tr>
<td align="center" width="280">
<strong>Help Command</strong><br />
<sub>View all available commands</sub><br /><br />
<img src="./public/screenshots/whatsapp-help.png" alt="WhatsApp Help" width="250" />
</td>
<td align="center" width="280">
<strong>List Tasks & Agents</strong><br />
<sub>Check status on the go</sub><br /><br />
<img src="./public/screenshots/whatsapp-list.png" alt="WhatsApp List" width="250" />
</td>
<td align="center" width="280">
<strong>Create & Merge</strong><br />
<sub>Create tasks and merge branches</sub><br /><br />
<img src="./public/screenshots/whatsapp-create-merge.png" alt="WhatsApp Create & Merge" width="250" />
</td>
</tr>
</table>

</details>

---

## 🎯 The Problem

Managing AI coding assistants today is **fragmented and inefficient**:

- 🔀 **Scattered Tools** — Jumping between different AI assistants with no unified view
- 📊 **No Visibility** — Can't track what AI agents are working on or their progress
- 📱 **Desk-Bound** — Must be at your computer to delegate coding tasks
- 🔄 **Manual Merging** — No streamlined way to review and ship AI-generated code

---

## 💡 The Solution

**CrewAI** is a unified control center for AI coding agents that lets you:

```
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│   📱 Create tasks from WhatsApp     →   🤖 Agents execute     │
│   🔍 Monitor progress live          →   ✅ Merge with one cmd │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

**Delegate coding. Review results. Ship faster.**

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🤖 **Agent Dashboard** | Register and manage multiple AI coding agents (Claude, Cursor, Copilot) |
| 📱 **WhatsApp Control** | Create tasks, check status, and merge code — all from your phone |
| 🔗 **GitHub Integration** | Auto-track commits via webhooks, merge branches with one command |
| ⚡ **Live Updates** | Activity feed showing all agent actions and task progress |
| 🔄 **Auto-merge** | Review completed work and merge to main instantly |
| 🛠️ **Background Worker** | Autonomous task execution using Claude Code CLI |

---

## 🔄 How It Works

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│  1. CREATE TASK │   ───▶  │  2. AGENT WORKS │   ───▶  │  3. MERGE CODE  │
│                 │         │                 │         │                 │
│   via WhatsApp  │         │  Claude Code    │         │  One command    │
│   or Dashboard  │         │  executes task  │         │  to ship        │
│                 │         │                 │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```

**Example WhatsApp Flow:**
```
You:  create task mopatell/repo | Fix login bug | OAuth redirect failing
Bot:  ✅ Task created: Fix login bug
      Agent: Claude-1
      Branch: task/1738123456

You:  list tasks
Bot:  📋 Recent Tasks:
      1. Fix login bug - ✅ completed (Claude-1)

You:  merge task/1738123456
Bot:  ✅ Merged into main. Branch deleted.
```

---

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│    WhatsApp     │────▶│    Next.js      │────▶│    Supabase     │
│    (Twilio)     │     │    Dashboard    │     │    Database     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│     GitHub      │◀────│     Worker      │────▶│   Claude Code   │
│   (Webhooks)    │     │    (Node.js)    │     │      CLI        │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

---

## 🛠️ Tech Stack

<table>
<tr>
<td align="center" width="150">
<strong>Next.js 16</strong><br />
<sub>App Router</sub>
</td>
<td align="center" width="150">
<strong>React 19</strong><br />
<sub>UI Library</sub>
</td>
<td align="center" width="150">
<strong>TypeScript 5</strong><br />
<sub>Type Safety</sub>
</td>
<td align="center" width="150">
<strong>Tailwind CSS</strong><br />
<sub>Styling</sub>
</td>
</tr>
<tr>
<td align="center" width="150">
<strong>Supabase</strong><br />
<sub>Database + Auth</sub>
</td>
<td align="center" width="150">
<strong>GitHub API</strong><br />
<sub>Webhooks + Merge</sub>
</td>
<td align="center" width="150">
<strong>Twilio</strong><br />
<sub>WhatsApp API</sub>
</td>
<td align="center" width="150">
<strong>Claude Code</strong><br />
<sub>AI Execution</sub>
</td>
</tr>
</table>

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or pnpm
- Supabase account
- GitHub account with Personal Access Token
- Twilio account (for WhatsApp)

### Installation

```bash
# Clone the repository
git clone https://github.com/mopatell/ai-boomi.git
cd ai-boomi

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Run development server
npm run dev
```

### Start the Worker

```bash
cd worker
npm install
npm run dev
```

Visit `http://localhost:3000` to see the dashboard.

---

## 📱 WhatsApp Commands

| Command | Description |
|---------|-------------|
| `create task <repo> \| <title> \| <description>` | Create a new coding task |
| `list tasks` | View recent tasks with status |
| `list agents` | See all agents and their current state |
| `merge <branch>` | Merge completed branch to main |
| `help` | Show all available commands |

---

<details>
<summary><strong>⚙️ Environment Variables</strong></summary>

### Dashboard (.env.local)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# GitHub
GITHUB_WEBHOOK_SECRET=your-webhook-secret
GITHUB_TOKEN=ghp_your_token_here

# Twilio WhatsApp
TWILIO_AUTH_TOKEN=your-twilio-auth-token
WHATSAPP_ALLOWLIST=+1234567890,+0987654321
```

### Worker (.env)

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
REPOS_BASE_PATH=/path/to/repos
POLL_INTERVAL=5000
```

</details>

<details>
<summary><strong>📁 Project Structure</strong></summary>

```
ai-boomi/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx           # Dashboard home
│   │   ├── landing/           # Public landing page
│   │   ├── agents/            # Agent management
│   │   ├── tasks/             # Task management
│   │   ├── activity/          # Activity timeline
│   │   └── api/               # API routes
│   │       ├── agents/
│   │       ├── tasks/
│   │       └── webhooks/
│   │           ├── github/    # GitHub webhook
│   │           └── twilio/    # WhatsApp webhook
│   ├── components/            # React components
│   │   └── landing/           # Landing page components
│   └── lib/                   # Utilities
│       ├── supabase/          # Supabase clients
│       ├── github.ts          # GitHub API helpers
│       └── twilio.ts          # Twilio helpers
├── worker/                    # Background task executor
│   ├── index.ts              # Polling loop
│   ├── executor.ts           # Claude Code execution
│   └── repos/                # Cloned repositories
└── supabase/
    └── schema.sql            # Database schema
```

</details>

<details>
<summary><strong>🔌 API Endpoints</strong></summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/agents` | List all agents |
| `POST` | `/api/agents` | Create new agent |
| `PATCH` | `/api/agents/:id` | Update agent |
| `GET` | `/api/tasks` | List all tasks |
| `POST` | `/api/tasks` | Create new task |
| `PATCH` | `/api/tasks/:id` | Update task |
| `POST` | `/api/tasks/:id/merge` | Merge task branch |
| `GET` | `/api/activity` | Get activity feed |
| `POST` | `/api/webhooks/github` | GitHub push webhook |
| `POST` | `/api/webhooks/twilio` | WhatsApp webhook |

</details>

---

## 🗄️ Database Schema

```sql
agents      →  id, name, type, status, github_username
tasks       →  id, agent_id, title, description, status, branch, repo
commits     →  id, agent_id, task_id, sha, message, repo, branch
activity    →  id, agent_id, event_type, title, metadata
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 🙏 Acknowledgments

<div align="center">

Powered by

[![Claude](https://img.shields.io/badge/Claude-Anthropic-orange?style=flat-square)](https://anthropic.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3FCF8E?style=flat-square&logo=supabase)](https://supabase.com/)
[![Twilio](https://img.shields.io/badge/Twilio-WhatsApp-F22F46?style=flat-square&logo=twilio)](https://twilio.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Hosting-black?style=flat-square&logo=vercel)](https://vercel.com/)

</div>
