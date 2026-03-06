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
  role: 'executive',
  setRole: () => {},
  roleLabel: 'CFO / Executive',
  defaultPath: '/dashboard/executive',
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('executive');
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
