import Link from "next/link";

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
        background:
          "radial-gradient(circle at top left, rgba(181, 237, 230, 0.55), transparent 26%), radial-gradient(circle at top right, rgba(255, 210, 143, 0.42), transparent 24%), linear-gradient(180deg, #faf4e8 0%, #f7f1e5 55%, #f5efdf 100%)",
      }}
    >
      <section
        style={{
          width: "min(700px, 100%)",
          padding: "2.2rem",
          borderRadius: "2rem",
          background: "rgba(255,252,247,.94)",
          boxShadow: "0 22px 55px rgba(50, 45, 34, 0.12)",
          textAlign: "center",
        }}
      >
        <p style={{ margin: 0, letterSpacing: ".16em", textTransform: "uppercase", fontSize: ".72rem", color: "#5d8d86", fontWeight: 700 }}>
          Route Missing
        </p>
        <h1 style={{ margin: "1rem 0 .75rem", fontSize: "3rem", lineHeight: 1 }}>This page does not exist.</h1>
        <p style={{ margin: 0, color: "#6a706f", lineHeight: 1.7 }}>
          The route you tried to open is not available right now. Head back to the dashboard or explore the community feed.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: ".8rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
          <Link href="/dashboard" className="primary-button">Go to dashboard</Link>
          <Link href="/explore" className="secondary-button">Open explore</Link>
        </div>
      </section>
    </div>
  );
}
