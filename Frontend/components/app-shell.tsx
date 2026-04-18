"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BrainCircuit, ChevronDown, Home, LayoutDashboard, Medal, Menu, MessageSquareText, PlusSquare, Search, UserRound, X } from "lucide-react";
import { useHelplytics } from "./providers/helplytics-provider";
import { cn } from "@/lib/utils";

const defaultNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/explore", label: "Explore", icon: Search },
  { href: "/create-request", label: "Create Request", icon: PlusSquare },
  { href: "/ai-center", label: "AI Center", icon: BrainCircuit },
  { href: "/messages", label: "Messages", icon: MessageSquareText },
  { href: "/leaderboard", label: "Leaderboard", icon: Medal },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: UserRound },
];

type ShellNavItem = {
  href: string;
  label: string;
  icon?: React.ComponentType<{ size?: number }>;
};

type NavGroup = {
  label: string;
  icon?: React.ComponentType<{ size?: number }>;
  items: ShellNavItem[];
};

function getStableNavItems(navItems: ShellNavItem[], isAuthenticated: boolean) {
  if (!isAuthenticated) {
    return navItems;
  }

  const merged = new Map<string, ShellNavItem>();
  defaultNavItems.forEach((item) => merged.set(item.href, item));
  navItems.forEach((item) => merged.set(item.href, item));

  return Array.from(merged.values());
}

function DesktopNav({ navItems, unread }: { navItems: ShellNavItem[]; unread: number }) {
  const pathname = usePathname();
  const [activePath, setActivePath] = useState<string>("");
  const [openGroup, setOpenGroup] = useState<string>("");

  useEffect(() => {
    if (pathname) {
      setActivePath(pathname);
    }
  }, [pathname]);

  const directItems = navItems.filter((item) =>
    ["/dashboard", "/explore", "/create-request"].includes(item.href),
  );

  const groups: NavGroup[] = [
    {
      label: "More",
      icon: ChevronDown,
      items: navItems.filter((item) =>
        ["/ai-center", "/messages", "/notifications", "/leaderboard", "/profile"].includes(item.href),
      ),
    },
  ].filter((group) => group.items.length);

  return (
    <nav className="desktop-nav">
      <Link href="/" className={cn("nav-pill", activePath === "/" && "is-active")}>
        <Home size={16} />
        Home
      </Link>
      {directItems.map((item) => {
        const Icon = item.icon;
        const isActive = activePath.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} className={cn("nav-pill", isActive && "is-active")}>
            {Icon ? <Icon size={16} /> : null}
            {item.label}
            {item.href === "/notifications" && unread > 0 ? <span className="nav-badge">{unread}</span> : null}
          </Link>
        );
      })}
      {groups.map((group) => {
        const GroupIcon = group.icon;
        const isActive = group.items.some((item) => activePath.startsWith(item.href));
        return (
          <div
            key={group.label}
            className="nav-dropdown"
            onMouseEnter={() => setOpenGroup(group.label)}
            onMouseLeave={() => setOpenGroup("")}
          >
            <button
              type="button"
              className={cn("nav-pill nav-dropdown-trigger", isActive && "is-active")}
              onClick={() => setOpenGroup((current) => (current === group.label ? "" : group.label))}
            >
              {group.label}
              {GroupIcon ? <GroupIcon size={16} /> : null}
            </button>
            <div className={cn("nav-dropdown-menu", openGroup === group.label && "is-open")}>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn("nav-dropdown-link", activePath.startsWith(item.href) && "is-active")}
                    onClick={() => setOpenGroup("")}
                  >
                    {Icon ? <Icon size={16} /> : null}
                    <span>{item.label}</span>
                    {item.href === "/notifications" && unread > 0 ? <span className="nav-badge">{unread}</span> : null}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

function MobileSidebar({
  navItems,
  onClose,
  open,
  unread,
}: {
  navItems: ShellNavItem[];
  onClose: () => void;
  open: boolean;
  unread: number;
}) {
  const pathname = usePathname();
  const directItems = navItems.filter((item) =>
    ["/dashboard", "/explore", "/create-request"].includes(item.href),
  );
  const groups: NavGroup[] = [
    {
      label: "More",
      items: navItems.filter((item) =>
        ["/ai-center", "/messages", "/notifications", "/leaderboard", "/profile"].includes(item.href),
      ),
    },
  ].filter((group) => group.items.length);

  return (
    <>
      <button
        type="button"
        className="mobile-nav-toggle"
        onClick={onClose}
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
      />
      <aside className={cn("mobile-sidebar", open && "is-open")}>
        <div className="mobile-sidebar-header">
          <strong>Navigation</strong>
          <button type="button" className="mobile-icon-button" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav className="mobile-sidebar-nav">
          <Link href="/" className={cn("mobile-nav-link", pathname === "/" && "is-active")} onClick={onClose}>
            <Home size={18} />
            Home
          </Link>
          {directItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={cn("mobile-nav-link", isActive && "is-active")} onClick={onClose}>
                {Icon ? <Icon size={18} /> : null}
                <span>{item.label}</span>
                {item.href === "/notifications" && unread > 0 ? <span className="nav-badge">{unread}</span> : null}
              </Link>
            );
          })}
          {groups.map((group) => (
            <div key={group.label} className="mobile-nav-group">
              <p className="tiny-label">{group.label}</p>
              <div className="mobile-nav-group-links">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link key={item.href} href={item.href} className={cn("mobile-nav-link", isActive && "is-active")} onClick={onClose}>
                      {Icon ? <Icon size={18} /> : null}
                      <span>{item.label}</span>
                      {item.href === "/notifications" && unread > 0 ? <span className="nav-badge">{unread}</span> : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>
      {open ? <div className="mobile-sidebar-backdrop" onClick={onClose} /> : null}
    </>
  );
}

export function AppShell({
  children,
  navItems = defaultNavItems,
  rightSlot,
  compact = false,
}: {
  children: React.ReactNode;
  navItems?: ShellNavItem[];
  rightSlot?: React.ReactNode;
  compact?: boolean;
}) {
  const pathname = usePathname();
  const { booted, currentUser, logout, notifications } = useHelplytics();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const unread = (notifications || []).filter((notification) => !notification.isRead).length;
  const stableNavItems = getStableNavItems(navItems, Boolean(currentUser));
  const isProtectedRoute = [
    "/dashboard",
    "/explore",
    "/create-request",
    "/requests",
    "/messages",
    "/leaderboard",
    "/ai-center",
    "/notifications",
    "/profile",
    "/onboarding",
  ].some((route) => pathname.startsWith(route));

  useEffect(() => {
    if (!sidebarOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [sidebarOpen]);

  const handleLogout = () => {
    logout();
    window.location.assign("/");
  };

  return (
    <div className="page-wrap">
      <header className={cn("topbar", compact && "topbar-compact")}>
        <Link href="/" className="brand">
          <span className="brand-mark">H</span>
          <span>Helplytics AI</span>
        </Link>

        <Suspense fallback={<nav className="desktop-nav" />}>
          <DesktopNav navItems={stableNavItems} unread={unread} />
        </Suspense>

        <button
          type="button"
          className="mobile-icon-button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        {rightSlot ? (
          <div className="topbar-user">{rightSlot}</div>
        ) : (
          <div className="topbar-user">
            <div className="topbar-user-copy">
              <p className="tiny-label">Signed in as</p>
              <p className="topbar-name">{currentUser?.name || "Visitor"}</p>
            </div>
            <button type="button" className="primary-button subtle" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        )}
      </header>

      <MobileSidebar
        navItems={stableNavItems}
        open={sidebarOpen}
        unread={unread}
        onClose={() => setSidebarOpen(false)}
      />

      <main>
        {!booted && isProtectedRoute ? (
          <section className="card loading-shell">
            <p className="tiny-label">Loading</p>
            <h2>Preparing your workspace...</h2>
            <p className="muted">Session aur requests sync ho rahi hain.</p>
          </section>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
