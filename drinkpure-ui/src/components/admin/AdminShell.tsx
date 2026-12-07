import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import type { StaffRole } from "@domain/accounts";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/DrinkPureUI";

const modules = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/admin" },
  { label: "Companies", icon: Users, to: "/admin/companies" },
  { label: "Stock", to: "/admin/stock", icon: Package },
  { label: "Orders", to: "/admin/orders", icon: ShoppingBag },
  { label: "Live deliveries", to: "/admin/deliveries", icon: Truck },
  { label: "Bills & payments", to: "/admin/billing", icon: Wallet },
] as const;

export function AdminShell({ children, actor, role }: { children: ReactNode; actor?: string; role?: StaffRole }) {
  return (
    <div className="admin-dashboard">
      <aside className="admin-dashboard-sidebar">
        <BrandLogo />
        <nav aria-label="Admin navigation" className="admin-dashboard-nav">
          {modules.map((item) => {
            const { label, icon: Icon } = item;
            const content = (
              <>
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </>
            );
            return (
              <Link
                key={label}
                to={item.to}
                activeOptions={{ exact: item.to === "/admin", includeSearch: false }}
              >
                {content}
              </Link>
            );
          })}
          {role === "admin" && (
            <Link to="/admin/access"><Users size={16} aria-hidden="true" /> Account access</Link>
          )}
        </nav>
        <div className="admin-dashboard-account">
          {actor && (
            <span className="admin-ops-account" title={actor}>
              {actor}
            </span>
          )}
          <Link to="/" className="admin-dashboard-back">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Website
          </Link>
          <form method="post" action="/admin">
            <Button type="submit" variant="outline" size="sm" className="rounded-full">
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </Button>
          </form>
        </div>
      </aside>
      <div className="admin-dashboard-main">{children}</div>
    </div>
  );
}
