import { type ReactNode, createContext, useContext, useState } from "react";
import type { RoleUser, UserRole } from "../types";

interface RoleContextValue {
  currentUser: RoleUser;
  setRole: (role: UserRole) => void;
}

const ROLE_USERS: Record<UserRole, RoleUser> = {
  Citizen: { role: "Citizen", name: "Ramesh Kumar (Citizen)" },
  Verifier: {
    role: "Verifier",
    name: "Priya Singh (Verifier)",
    officerId: "OFF-001",
  },
  Admin: { role: "Admin", name: "Rajesh Kumar (Admin)", officerId: "ADM-001" },
};

const RoleContext = createContext<RoleContextValue>({
  currentUser: ROLE_USERS.Admin,
  setRole: () => {},
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<RoleUser>(ROLE_USERS.Admin);

  const setRole = (role: UserRole) => {
    setCurrentUser(ROLE_USERS[role]);
  };

  return (
    <RoleContext.Provider value={{ currentUser, setRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
