'use client';

import { ThemeProvider } from 'next-themes';
import { RoleProvider } from '@/hooks/use-role';
import { Sidebar } from '@/components/layout/sidebar';
import { TopBar } from '@/components/layout/top-bar';
import { PrintHeader } from '@/components/layout/print-header';
import { Toaster } from '@/components/ui/sonner';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RoleProvider>
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <TopBar />
            <main className="flex-1 overflow-y-auto p-6 bg-muted/30">
              <PrintHeader />
              {children}
            </main>
          </div>
        </div>
        <Toaster />
      </RoleProvider>
    </ThemeProvider>
  );
}
