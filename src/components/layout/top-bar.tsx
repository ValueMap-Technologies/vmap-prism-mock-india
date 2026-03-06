'use client';

import { useRole } from '@/hooks/use-role';
import { usePrint } from '@/hooks/use-print';
import { ROLES } from '@/config/roles';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Sun, Moon, FileDown, Printer, Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Role } from '@/types';
import { toast } from 'sonner';

export function TopBar() {
  const { role, setRole, roleLabel } = useRole();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { handlePrint, isPreparing } = usePrint();

  const handleRoleChange = (newRole: string) => {
    const r = newRole as Role;
    setRole(r);
    const config = ROLES.find((ro) => ro.id === r);
    if (config) router.push(config.defaultPath);
  };

  const handleSaveAsPdf = () => {
    toast.info('Select "Save as PDF" as the destination in the print dialog', { duration: 4000 });
    handlePrint();
  };

  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-6">
      <div>
        <p className="text-sm text-muted-foreground">
          Viewing as: <span className="font-medium text-foreground">{roleLabel}</span>
        </p>
      </div>
      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 print-hide"
              disabled={isPreparing}
            >
              {isPreparing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              <span className="sr-only">Export options</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print Dashboard
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSaveAsPdf}>
              <Download className="h-4 w-4 mr-2" />
              Save as PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="h-9 w-9 print-hide"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
        <Select value={role} onValueChange={handleRoleChange}>
          <SelectTrigger className="w-56 print-hide">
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
