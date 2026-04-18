export default function Loading() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background:
          "radial-gradient(circle at top left, rgba(181, 237, 230, 0.55), transparent 26%), radial-gradient(circle at top right, rgba(255, 210, 143, 0.42), transparent 24%), linear-gradient(180deg, #faf4e8 0%, #f7f1e5 55%, #f5efdf 100%)",
      }}
    >
      <div
        style={{
          padding: "1.5rem 2rem",
          borderRadius: "1.5rem",
          background: "rgba(255,252,247,.92)",
          boxShadow: "0 22px 55px rgba(50, 45, 34, 0.12)",
          color: "#1f2728",
          fontWeight: 700,
        }}
      >
        Loading Helplytics AI...
      </div>
    </div>
  );
}
