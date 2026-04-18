import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Tag } from "@/components/ui";

export default function LandingPage() {
  return (
    <AppShell
      navItems={[
        { href: "/explore", label: "Explore" },
        { href: "/leaderboard", label: "Leaderboard" },
        { href: "/ai-center", label: "AI Center" },
      ]}
      rightSlot={
        <div className="button-row">
          <span className="tiny-label" style={{ marginBottom: 0 }}>Live community signals</span>
          <Link href="/auth" className="primary-button subtle">Join the platform</Link>
        </div>
      }
      compact
    >
      <section className="landing-top">
        <article className="soft-panel landing-hero-card">
          <p className="section-eyebrow">SAYL Brain Coding Night 2026</p>
          <h1 className="hero-display" style={{ color: "var(--ink)" }}>
            Find help faster.
            <br />
            Become help that matters.
          </h1>
          <p className="hero-copy" style={{ color: "var(--muted)", maxWidth: "38rem" }}>
            Helplytics AI is a community-powered support network designed for students, creators, and builders. Ask for help, offer support, and follow through with premium startup-style workflows.
          </p>
          <div className="button-row">
            <Link href="/auth" className="primary-button">
              Open product demo
            </Link>
            <Link href="/create-request" className="secondary-button">
              Post a request
            </Link>
          </div>
          <div className="kpi-grid">
            <article className="metric-tile">
              <p className="section-eyebrow">Members</p>
              <h3>384+</h3>
              <p className="muted">Students, mentors, and helpers in the loop.</p>
            </article>
            <article className="metric-tile">
              <p className="section-eyebrow">Requests</p>
              <h3>124+</h3>
              <p className="muted">Support posts shared across learning journeys.</p>
            </article>
            <article className="metric-tile">
              <p className="section-eyebrow">Solved</p>
              <h3>69+</h3>
              <p className="muted">Problems resolved through thoughtful matching.</p>
            </article>
          </div>
        </article>

        <article className="dark-panel">
          <p className="tiny-label inverse">Live Product Feel</p>
          <h2 style={{ color: "white", fontSize: "2.3rem", lineHeight: 1.02, marginTop: 0 }}>More than a form. More like an ecosystem.</h2>
          <p className="hero-copy" style={{ maxWidth: "28rem" }}>
            A polished multi-page experience powered by practical platform flows, AI-assisted request creation, trust-led collaboration, and dashboarded community visibility.
          </p>
          <div className="stack">
            <div className="subtle-card">
              <strong>AI request intelligence</strong>
              <p className="muted" style={{ marginTop: "0.4rem" }}>Auto-categorization, urgency detection, tags, rewrite suggestions, and trend snapshots.</p>
            </div>
            <div className="subtle-card">
              <strong>Community trust graph</strong>
              <p className="muted" style={{ marginTop: "0.4rem" }}>Badges, helper rankings, trust score boosts, and visible contribution history.</p>
            </div>
            <div className="subtle-card">
              <strong>100%</strong>
              <p className="muted" style={{ marginTop: "0.4rem" }}>Startup-style UI language carried consistently across the product experience.</p>
            </div>
          </div>
        </article>
      </section>

      <section className="soft-panel landing-hero-card" style={{ marginTop: "1.6rem" }}>
        <p className="section-eyebrow">Core Flow</p>
        <h2 style={{ fontSize: "2.4rem", marginTop: 0 }}>From struggling alone to solving together</h2>
        <div className="feature-list">
          <article className="feature-tile">
            <h3>Ask for help clearly</h3>
            <p className="muted">Create structured requests with category, urgency, AI suggestions, and tags from attached context.</p>
          </article>
          <article className="feature-tile">
            <h3>Discover the right people</h3>
            <p className="muted">Use the explore feed, helper trust score, locations, and matching skills to move quickly once a fit appears.</p>
          </article>
          <article className="feature-tile">
            <h3>Track real contribution</h3>
            <p className="muted">Trust score, badges, solved requests, and message history create community-legible meaning for support.</p>
          </article>
        </div>
      </section>

      <section className="soft-panel landing-hero-card" style={{ marginTop: "1.6rem" }}>
        <div className="card-title-row">
          <div>
            <p className="section-eyebrow">Featured Requests</p>
            <h2 style={{ fontSize: "2.4rem", marginTop: 0 }}>Community problems currently in motion</h2>
          </div>
          <Link href="/explore" className="secondary-button">View full feed</Link>
        </div>
        <div className="three-grid">
          {[
            {
              title: "Need help",
              tags: ["Web Development", "High", "Solved"],
              author: "Ayesha Khan",
              detail: "Karachi | 1 helper interested",
            },
            {
              title: "Need help making my portfolio responsive before demo day",
              tags: ["Web Development", "High", "Open"],
              author: "Sara Noor",
              detail: "Karachi | 1 helper interested",
            },
            {
              title: "Looking for Figma feedback on a volunteer event poster",
              tags: ["Design", "Medium", "Open"],
              author: "Ayesha Khan",
              detail: "Lahore | 1 helper interested",
            },
          ].map((request) => (
            <article key={request.title} className="request-card">
              <div className="tag-row">
                <Tag>{request.tags[0]}</Tag>
                <Tag tone={request.tags[1] === "High" ? "hot" : "default"}>{request.tags[1]}</Tag>
                <Tag tone={request.tags[2] === "Solved" ? "success" : "default"}>{request.tags[2]}</Tag>
              </div>
              <h3>{request.title}</h3>
              <p>{request.detail}</p>
              <div className="request-meta">
                <span>{request.author}</span>
                <Link href="/explore" className="ghost-link">
                  Open details
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
