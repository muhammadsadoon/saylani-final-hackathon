"use client";

import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { formatDateTime } from "@/lib/utils";

export default function NotificationsPage() {
  const { notifications, markNotificationRead } = useHelplytics();

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/explore", label: "Explore" },
        { href: "/notifications", label: "Notifications" },
      ]}
      compact
    >
      <PageHero
        eyebrow="Notifications"
        title="Stay updated on requests, helpers, and trust signals."
        description="A clean feed for new requests, matches, help responses, and AI status updates."
      />

      <section className="card" style={{ marginTop: "1.5rem" }}>
        <p className="tiny-label">Live Updates</p>
        <h2>Notification feed</h2>
        <div className="divider-list">
          {notifications.map((notification) => (
            <article key={notification.id} className="notification-line">
              <div>
                <strong>{notification.message}</strong>
                <p className="muted" style={{ marginTop: "0.45rem" }}>{notification.type} | {formatDateTime(notification.createdAt)}</p>
              </div>
              <button type="button" className="secondary-button" onClick={() => markNotificationRead(notification.id)}>
                {notification.isRead ? "Read" : "Unread"}
              </button>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
