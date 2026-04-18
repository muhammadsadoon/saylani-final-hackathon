"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { formatDateTime } from "@/lib/utils";

export default function MessagesPage() {
  const { currentUser, messages, requests, users, sendMessage, getUserById } = useHelplytics();
  const [receiverId, setReceiverId] = useState(users[0]?.id || "");
  const [requestId, setRequestId] = useState(requests[0]?.id || "");
  const [message, setMessage] = useState("");

  const visibleMessages = useMemo(
    () =>
      messages.filter((entry) => entry.senderId === currentUser?.id || entry.receiverId === currentUser?.id).slice().reverse(),
    [currentUser?.id, messages],
  );

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/explore", label: "Explore" },
        { href: "/messages", label: "Messages" },
      ]}
      compact
    >
      <PageHero
        eyebrow="Interaction / Messaging"
        title="Keep support moving through direct communication."
        description="Basic messaging gives helpers and requesters a clear follow-up path once a match happens."
      />

      <div className="app-two-column-wide">
        <section className="card">
          <p className="tiny-label">Conversation Stream</p>
          <h2>Recent messages</h2>
          <div className="stack">
            {visibleMessages.map((entry) => {
              const sender = getUserById(entry.senderId);
              const receiver = getUserById(entry.receiverId);
              return (
                <article key={entry.id} className="message-row">
                  <div className="list-row">
                    <strong>{sender?.name} to {receiver?.name}</strong>
                    <span className="score-pill">{formatDateTime(entry.createdAt)}</span>
                  </div>
                  <p className="muted" style={{ marginTop: "0.65rem" }}>{entry.message}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="card">
          <p className="tiny-label">Send Message</p>
          <h2 style={{ fontSize: "3rem", lineHeight: 1.05 }}>Start a conversation</h2>
          <div className="stack">
            <div className="field">
              <label>To</label>
              <select value={receiverId} onChange={(event) => setReceiverId(event.target.value)}>
                {users.filter((user) => user.id !== currentUser?.id).map((user) => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Linked request</label>
              <select value={requestId} onChange={(event) => setRequestId(event.target.value)}>
                {requests.map((request) => (
                  <option key={request.id} value={request.id}>{request.title}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Message</label>
              <textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Share support details, ask for files, or suggest next steps." />
            </div>
            <button
              type="button"
              className="primary-button"
              onClick={() => {
                if (!message.trim()) return;
                void sendMessage({ receiverId, requestId, message });
                setMessage("");
              }}
            >
              Send
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
