import { Wordmark } from "./ui/Logo";

/** Links point at the home page's sections, so the nav works from every page. */
export function Nav({ current }: { current?: "about" }) {
  return (
    <header className="nav fade">
      <a href="/" aria-label="VoWHELM home"><Wordmark height={20} /></a>
      <nav className="nav-links" aria-label="Main">
        <a href="/#story">The story</a>
        <a href="/#network">The network</a>
        <a href="/#hospitals">Hospitals</a>
        <a href="/#drivers">Ambulances</a>
        <a href="/about" aria-current={current === "about" ? "page" : undefined} className={current === "about" ? "on" : undefined}>About</a>
      </nav>
      <a className="pill pill-cyan" href="/#join">Partner with us</a>
    </header>
  );
}
