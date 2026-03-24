'use client';

import { useRouter } from 'next/navigation';
import { useRole } from '@/hooks/use-role';
import { ROLES } from '@/config/roles';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Role } from '@/types';
import { Gauge, Layers, Package, Users } from 'lucide-react';

const ROLE_ICONS: Record<Role, React.ComponentType<{ className?: string }>> = {
  'segment-head': Gauge,
  'group-head': Layers,
  'product-manager': Package,
  'relationship-manager': Users,
};

export default function HomePage() {
  const router = useRouter();
  const { setRole } = useRole();

  const handleSelectRole = (roleId: Role) => {
    setRole(roleId);
    const config = ROLES.find((r) => r.id === roleId);
    if (config) router.push(config.defaultPath);
  };

  return (
    <div className="max-w-4xl mx-auto py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold tracking-tight">Welcome to ValueMap Prism</h1>
        <p className="text-muted-foreground mt-2">SME Profitability Intelligence Platform — POC</p>
        <p className="text-sm text-muted-foreground/70 mt-1">Select your role to access your personalized dashboard</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ROLES.map((role) => {
          const Icon = ROLE_ICONS[role.id];
          return (
            <Card key={role.id} className="cursor-pointer hover:border-primary transition-colors" onClick={() => handleSelectRole(role.id)}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    {Icon && <Icon className="h-5 w-5 text-primary" />}
                  </div>
                  <CardTitle className="text-base">{role.label}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{role.description}</p>
                <Button variant="link" className="px-0 mt-2 text-sm">
                  Open Dashboard →
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
