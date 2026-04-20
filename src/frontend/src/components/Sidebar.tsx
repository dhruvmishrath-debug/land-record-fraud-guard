import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useLocation } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Bell,
  ChevronDown,
  FileQuestion,
  LayoutDashboard,
  MapPin,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { useRole } from "../context/RoleContext";
import { useListPendingTransfers } from "../hooks/useBackend";
import type { UserRole } from "../types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | null;
  roles?: UserRole[];
}

export function Sidebar() {
  const location = useLocation();
  const { currentUser, setRole } = useRole();
  const { data: pendingTransfers } = useListPendingTransfers();
  const pendingCount = pendingTransfers?.length ?? 0;

  const navItems: NavItem[] = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Land Records", href: "/records", icon: MapPin },
    {
      label: "Transfers",
      href: "/transfers",
      icon: ArrowLeftRight,
      badge: pendingCount > 0 ? pendingCount : null,
    },
    {
      label: "Verifier Panel",
      href: "/verifier",
      icon: ShieldCheck,
      roles: ["Verifier", "Admin"],
    },
    { label: "Disputes", href: "/disputes", icon: FileQuestion },
    { label: "Notifications", href: "/notifications", icon: Bell },
    { label: "Admin Panel", href: "/admin", icon: Settings, roles: ["Admin"] },
  ];

  const visibleItems = navItems.filter(
    (item) => !item.roles || item.roles.includes(currentUser.role),
  );

  const isActive = (href: string) => {
    if (href === "/") return location.pathname === "/";
    return location.pathname.startsWith(href);
  };

  return (
    <aside
      className="w-64 flex-shrink-0 bg-primary flex flex-col h-screen sticky top-0"
      data-ocid="sidebar"
    >
      {/* Logo / Brand */}
      <div className="px-4 py-5 border-b border-primary-foreground/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
            <MapPin className="w-5 h-5 text-accent-foreground" />
          </div>
          <div className="min-w-0">
            <p className="text-primary-foreground font-display font-semibold text-sm leading-tight truncate">
              Bhoomi Vahini
            </p>
            <p className="text-primary-foreground/60 text-xs truncate">
              Land Records Portal
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              data-ocid={`sidebar.nav.${item.label.toLowerCase().replace(/\s+/g, "_")}`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-smooth text-sm font-medium group ${
                active
                  ? "bg-primary-foreground/15 text-primary-foreground"
                  : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              }`}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 ${
                  active
                    ? "text-accent"
                    : "text-primary-foreground/50 group-hover:text-primary-foreground/80"
                }`}
              />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge != null && item.badge > 0 && (
                <Badge className="bg-accent text-accent-foreground text-xs h-5 min-w-5 px-1.5 flex items-center justify-center">
                  {item.badge}
                </Badge>
              )}
              {active && (
                <div className="w-1 h-4 rounded-full bg-accent absolute right-0" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Role Selector */}
      <div className="px-3 pb-4 border-t border-primary-foreground/10 pt-3">
        <p className="text-primary-foreground/40 text-xs font-medium uppercase tracking-wider mb-2 px-1">
          Demo Role
        </p>
        <Select
          value={currentUser.role}
          onValueChange={(v) => setRole(v as UserRole)}
        >
          <SelectTrigger
            className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground text-sm h-9"
            data-ocid="sidebar.role_select"
          >
            <User className="w-3.5 h-3.5 mr-2 text-primary-foreground/60" />
            <SelectValue />
            <ChevronDown className="w-3.5 h-3.5 ml-auto text-primary-foreground/60" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Citizen">Citizen</SelectItem>
            <SelectItem value="Verifier">Verifier</SelectItem>
            <SelectItem value="Admin">Admin</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-primary-foreground/40 text-xs mt-1.5 px-1 truncate">
          {currentUser.name}
        </p>
      </div>
    </aside>
  );
}
