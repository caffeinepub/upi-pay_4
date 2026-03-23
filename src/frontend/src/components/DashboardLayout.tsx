import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Bell,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Send,
  Settings as SettingsIcon,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import type { AppPage } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useMyProfile } from "../hooks/useQueries";
import Dashboard from "../pages/Dashboard";
import ScanPay from "../pages/ScanPay";
import SendMoney from "../pages/SendMoney";
import Settings from "../pages/Settings";
import Transactions from "../pages/Transactions";

const navItems: { id: AppPage; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "send", label: "Send Money", icon: Send },
  { id: "scan", label: "Scan & Pay", icon: QrCode },
  { id: "transactions", label: "Transactions", icon: History },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

interface Props {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
}

export default function DashboardLayout({ currentPage, onNavigate }: Props) {
  const { clear, identity } = useInternetIdentity();
  const { data: profile } = useMyProfile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const displayName =
    profile?.displayName ||
    identity?.getPrincipal().toString().slice(0, 8) ||
    "User";
  const initials = displayName.slice(0, 2).toUpperCase();

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={onNavigate} />;
      case "send":
        return <SendMoney />;
      case "scan":
        return <ScanPay onNavigate={onNavigate} />;
      case "transactions":
        return <Transactions />;
      case "settings":
        return <Settings />;
      default:
        return <Dashboard onNavigate={onNavigate} />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-sidebar transition-transform duration-300 md:relative md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center gap-2 px-5 border-b border-sidebar-border flex-shrink-0">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-400 via-white to-green-500" />
            <Zap className="absolute inset-0 m-auto w-4 h-4 text-primary" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">
            UPI Pay
          </span>
          <button
            type="button"
            className="ml-auto text-white/60 hover:text-white md:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                currentPage === item.id
                  ? "bg-white/15 text-white"
                  : "text-sidebar-foreground hover:bg-white/10 hover:text-white",
              )}
              data-ocid={`nav.${item.id}.link`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-sidebar-border flex-shrink-0">
          <button
            type="button"
            onClick={clear}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-white/10 hover:text-white transition-colors"
            data-ocid="nav.logout.button"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <header className="h-16 bg-card border-b border-border flex items-center px-5 gap-4 flex-shrink-0 shadow-xs">
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <Button
            variant="ghost"
            size="icon"
            className="relative text-muted-foreground"
            data-ocid="topbar.notifications.button"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive" />
          </Button>
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-secondary text-white text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium text-foreground hidden sm:block">
              {displayName}
            </span>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto">{renderPage()}</main>
      </div>
    </div>
  );
}
