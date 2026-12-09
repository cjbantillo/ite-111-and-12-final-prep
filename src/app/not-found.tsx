import Link from "next/link";

export default function NotFound() {
  return (
    <main className="cover band" style={{ minHeight: "100svh", display: "grid", alignItems: "center" }}>
      <div className="wrap">
        <h1>Page not found</h1>
        <p style={{ marginTop: 12 }}>That page doesn’t exist or you don’t have access to it.</p>
        <Link className="btn ghost" href="/" style={{ color: "var(--board-ink)" }}>Back to login</Link>
      </div>
    </main>
  );
}
