import { Bot, ListTodo, GitCommit, Activity, CheckCircle, Clock, XCircle } from "lucide-react";

export function DashboardPreview() {
  return (
    <section className="py-24 px-6 bg-zinc-900/30">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-12">
          <span className="text-xs font-mono text-purple-400 tracking-wider uppercase">
            // Dashboard
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mt-2 mb-4">
            Full visibility into your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              AI workforce
            </span>
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Monitor agents, track tasks, and view activity in real-time.
            Everything you need to manage your AI coding team.
          </p>
        </div>

        {/* Dashboard mockup */}
        <div className="relative">
          {/* Browser frame */}
          <div className="bg-zinc-800 rounded-xl overflow-hidden shadow-2xl border border-zinc-700">
            {/* Browser header */}
            <div className="flex items-center gap-2 px-4 py-3 bg-zinc-900 border-b border-zinc-700">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="px-4 py-1 bg-zinc-800 rounded-md text-zinc-500 text-xs font-mono">
                  crewai.app/dashboard
                </div>
              </div>
            </div>

            {/* Dashboard content */}
            <div className="flex min-h-[400px]">
              {/* Sidebar */}
              <div className="w-48 bg-zinc-900 border-r border-zinc-800 p-4 hidden md:block">
                <div className="text-xl font-bold text-white mb-6">CrewAI</div>
                <nav className="space-y-1">
                  <NavItem icon={Activity} label="Dashboard" active />
                  <NavItem icon={Bot} label="Agents" count={3} />
                  <NavItem icon={ListTodo} label="Tasks" count={5} />
                  <NavItem icon={GitCommit} label="Activity" />
                </nav>
              </div>

              {/* Main content */}
              <div className="flex-1 p-6 bg-zinc-950">
                <h1 className="text-xl font-bold text-white mb-4">Dashboard</h1>

                {/* Stats grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                  <StatCard title="Total Agents" value="3" color="blue" />
                  <StatCard title="Active Tasks" value="2" color="green" />
                  <StatCard title="Commits Today" value="12" color="purple" />
                  <StatCard title="Success Rate" value="94%" color="orange" />
                </div>

                {/* Recent activity */}
                <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-4">
                  <h2 className="text-sm font-semibold text-white mb-3">Recent Activity</h2>
                  <div className="space-y-3">
                    <ActivityItem
                      icon={CheckCircle}
                      iconColor="text-green-400"
                      title="Task completed: Fix login bug"
                      agent="Claude-1"
                      time="2m ago"
                    />
                    <ActivityItem
                      icon={Clock}
                      iconColor="text-blue-400"
                      title="Task started: Add dark mode"
                      agent="Claude-2"
                      time="15m ago"
                    />
                    <ActivityItem
                      icon={GitCommit}
                      iconColor="text-orange-400"
                      title="Commit pushed to task/1738123"
                      agent="Claude-1"
                      time="20m ago"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Decorative glow */}
          <div className="absolute -inset-4 bg-purple-500/10 rounded-2xl blur-3xl -z-10" />
        </div>
      </div>
    </section>
  );
}

function NavItem({
  icon: Icon,
  label,
  active,
  count,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
  count?: number;
}) {
  return (
    <div
      className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${
        active ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"
      }`}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4" />
        {label}
      </div>
      {count !== undefined && (
        <span className="text-xs bg-zinc-700 px-1.5 py-0.5 rounded">{count}</span>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color: "blue" | "green" | "purple" | "orange";
}) {
  const colors = {
    blue: "bg-blue-500/10 border-blue-500/20",
    green: "bg-green-500/10 border-green-500/20",
    purple: "bg-purple-500/10 border-purple-500/20",
    orange: "bg-orange-500/10 border-orange-500/20",
  };

  return (
    <div className={`p-3 rounded-lg border ${colors[color]}`}>
      <p className="text-zinc-500 text-xs">{title}</p>
      <p className="text-xl font-bold text-white">{value}</p>
    </div>
  );
}

function ActivityItem({
  icon: Icon,
  iconColor,
  title,
  agent,
  time,
}: {
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  title: string;
  agent: string;
  time: string;
}) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <Icon className={`w-4 h-4 ${iconColor} shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        <p className="text-zinc-300 truncate">{title}</p>
        <p className="text-zinc-500 text-xs">
          {agent} &bull; {time}
        </p>
      </div>
    </div>
  );
}
