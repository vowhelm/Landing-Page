import { Wordmark } from "./ui/Logo";

/** Links point at the home page's sections, so the nav works from every page. */
export function Nav() {
  return (
    <header className="nav fade">
      <a href="/" aria-label="VoWHELM home"><Wordmark height={20} /></a>
      <nav className="nav-links" aria-label="Main">
        <a href="/#story">The story</a>
        <a href="/#network">The network</a>
        <a href="/#why">Why VoWHELM</a>
        <a href="/#about">About</a>
        <a href="/#faq">FAQ</a>
      </nav>
      <a className="pill pill-cyan" href="/#join">Partner with us</a>
    </header>
  );
}
