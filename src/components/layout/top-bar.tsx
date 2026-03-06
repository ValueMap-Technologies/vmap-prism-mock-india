'use client';

import { useRole } from '@/hooks/use-role';
import { ROLES } from '@/config/roles';
import { useRouter } from 'next/navigation';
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
      <div className="flex items-center gap-4">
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
