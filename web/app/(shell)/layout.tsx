import { Sidebar } from "@/components/sidebar";
import { TopNav } from "@/components/top-nav";

export default function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <TopNav />
      <main className="ml-72 mt-16 min-h-[calc(100vh-4rem)] bg-background">
        {children}
      </main>
    </div>
  );
}
