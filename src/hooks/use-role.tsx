'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { Role } from '@/types';
import { getRoleConfig } from '@/config/roles';

interface RoleContextType {
  role: Role;
  setRole: (role: Role) => void;
  roleLabel: string;
  defaultPath: string;
}

const RoleContext = createContext<RoleContextType>({
  role: 'relationship-manager',
  setRole: () => {},
  roleLabel: 'Relationship Manager',
  defaultPath: '/dashboard/relationship-manager',
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('relationship-manager');
  const config = getRoleConfig(role);

  return (
    <RoleContext.Provider value={{ role, setRole, roleLabel: config.label, defaultPath: config.defaultPath }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
