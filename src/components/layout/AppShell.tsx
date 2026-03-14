import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Sidebar } from "@/components/layout/Sidebar";

interface AppShellProps {
  children: ReactNode;
}

export const AppShell = ({ children }: AppShellProps) => {
  return (
    <div className="app-shell md:flex">
      <Sidebar />
      <main className="app-main flex-1 p-4 md:p-8">
        <AppHeader />
        {children}
      </main>
    </div>
  );
};
