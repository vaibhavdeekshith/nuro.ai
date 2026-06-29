import { Navigation } from "@/components/Navigation";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      <Navigation />
      <main className="flex-1 pb-20 md:pb-0 overflow-auto">
        {children}
      </main>
    </div>
  );
}
