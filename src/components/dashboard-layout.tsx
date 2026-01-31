import { Nav } from "./nav";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className="ml-56 p-6">{children}</main>
    </div>
  );
}
