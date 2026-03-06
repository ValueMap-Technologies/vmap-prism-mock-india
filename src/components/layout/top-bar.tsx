'use client';

import { useRole } from '@/hooks/use-role';
import { ROLES } from '@/config/roles';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Role } from '@/types';

export function TopBar() {
  const { role, setRole, roleLabel } = useRole();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const handleRoleChange = (newRole: string) => {
    const r = newRole as Role;
    setRole(r);
    const config = ROLES.find((ro) => ro.id === r);
    if (config) router.push(config.defaultPath);
  };

  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-6">
      <div>
        <p className="text-sm text-muted-foreground">
          Viewing as: <span className="font-medium text-foreground">{roleLabel}</span>
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="h-9 w-9"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
        <Select value={role} onValueChange={handleRoleChange}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Switch role" />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </header>
  );
}
