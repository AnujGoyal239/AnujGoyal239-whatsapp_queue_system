import { Sidebar } from "@/components/layout/Sidebar";
import { UIProvider } from "@/context/UIContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <UIProvider>
      <div className="min-h-screen flex">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </UIProvider>
  );
}

