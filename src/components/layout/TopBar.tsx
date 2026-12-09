import Link from "next/link";
import { logout } from "@/app/actions/auth";

export function TopBar({ who, links }: { who?: string; links?: { href: string; label: string }[] }) {
  return (
    <header className="topbar">
      <div className="wrap">
        <Link href="/" className="brand">ITE mock exam</Link>
        <nav className="toplinks" aria-label="Main">
          {links?.map((l) => (
            <Link key={l.href} href={l.href}>{l.label}</Link>
          ))}
          {who && <span className="who">{who}</span>}
          {who && (
            <form action={logout}>
              <button type="submit">Log out</button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}
