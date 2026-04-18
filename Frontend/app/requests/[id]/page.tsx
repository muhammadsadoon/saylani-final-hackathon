"use client";

import { useEffect, useMemo, useState } from "react";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { Tag, UserChip } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export default function RequestDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    getMessagesByRequest,
    getRequestById,
    getUserById,
    currentUser,
    joinRequest,
    loadRequestMessages,
    sendMessage,
    solveRequest,
  } = useHelplytics();
  const [message, setMessage] = useState("");
  const [receiverId, setReceiverId] = useState("");
  const request = getRequestById(params.id);

  useEffect(() => {
    void loadRequestMessages(params.id);
  }, [params.id]);

  if (!request) {
    notFound();
  }

  const requester = getUserById(request.createdBy);
  const helpers = request.helpers.map((helperId) => getUserById(helperId)).filter(Boolean);
  const discussionUsers = [requester, ...helpers]
    .filter(Boolean)
    .filter((user) => user?.id !== currentUser?.id);
  const discussions = useMemo(
    () => getMessagesByRequest(request.id).slice().reverse(),
    [getMessagesByRequest, request.id],
  );

  useEffect(() => {
    if (discussionUsers.length && !receiverId) {
      setReceiverId(discussionUsers[0]?.id || "");
    }
  }, [discussionUsers, receiverId]);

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
        eyebrow="Request Detail"
        title={request.title}
        description={request.description}
        chips={
          <>
            <Tag>{request.category}</Tag>
            <Tag tone={request.urgency === "high" ? "hot" : "default"}>{request.urgency}</Tag>
            <Tag tone={request.status === "completed" ? "success" : "default"}>{request.status}</Tag>
          </>
        }
      />

      <div className="app-two-column-wide">
        <section className="stack">
          <article className="card">
            <p className="tiny-label">AI Summary</p>
            <p>{request.aiSummary}</p>
            <div className="tag-row">
              {request.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
          </article>
          <article className="card">
            <p className="tiny-label">Actions</p>
            <div className="button-row">
              {currentUser?.id !== request.createdBy ? (
                <button type="button" className="primary-button" onClick={() => void joinRequest(request.id)}>
                  I can help
                </button>
              ) : null}
              {currentUser?.id === request.createdBy || currentUser?.role === "admin" ? (
                <button type="button" className="secondary-button" onClick={() => void solveRequest(request.id)}>
                  Mark as solved
                </button>
              ) : null}
            </div>
          </article>
          <article className="card">
            <p className="tiny-label">Discussion</p>
            <h3>Discuss this issue</h3>
            <div className="stack">
              {discussions.length ? (
                discussions.map((entry) => {
                  const sender = getUserById(entry.senderId);
                  return (
                    <article key={entry.id} className="message-row">
                      <div className="list-row">
                        <strong>{sender?.name || "Community member"}</strong>
                        <span className="score-pill">{formatDateTime(entry.createdAt)}</span>
                      </div>
                      <p className="muted" style={{ marginTop: "0.65rem" }}>{entry.message}</p>
                    </article>
                  );
                })
              ) : (
                <div className="empty-state">Abhi is issue par koi discussion nahi hui.</div>
              )}
              {currentUser && discussionUsers.length ? (
                <>
                  <div className="field">
                    <label>Discuss with</label>
                    <select value={receiverId} onChange={(event) => setReceiverId(event.target.value)}>
                      {discussionUsers.map((user) =>
                        user ? <option key={user.id} value={user.id}>{user.name}</option> : null,
                      )}
                    </select>
                  </div>
                  <div className="field">
                    <label>Start discussion</label>
                    <textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Issue ke bare mein apna suggestion ya sawal likho." />
                  </div>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                      if (!message.trim() || !receiverId) return;
                      void sendMessage({
                        receiverId,
                        requestId: request.id,
                        message,
                      }).then(() => {
                        setMessage("");
                        void loadRequestMessages(request.id);
                      });
                    }}
                  >
                    Send discussion
                  </button>
                </>
              ) : null}
            </div>
          </article>
        </section>

        <section className="stack">
          <article className="card">
            <p className="tiny-label">Requester</p>
            {requester ? (
              <UserChip
                name={requester.name}
                detail={`${requester.location} | ${requester.skills.join(", ")}`}
                score={requester.trustScore}
              />
            ) : null}
          </article>
          <article className="card">
            <p className="tiny-label">Helpers</p>
            <h3>People ready to support</h3>
            <div className="stack">
              {helpers.map((helper) =>
                helper ? (
                  <UserChip key={helper.id} name={helper.name} detail={helper.skills.join(", ")} score={helper.trustScore} />
                ) : null,
              )}
            </div>
          </article>
        </section>
      </div>
    </AppShell>
  );
}
