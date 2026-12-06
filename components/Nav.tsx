import { Wordmark } from "./ui/Logo";

export function Nav() {
  return (
    <header className="nav fade">
      <a href="#top" aria-label="VoWHELM home"><Wordmark height={20} /></a>
      <nav className="nav-links" aria-label="Main">
        <a href="#story">The story</a>
        <a href="#network">The network</a>
        <a href="#hospitals">Hospitals</a>
        <a href="#drivers">Ambulances</a>
        <a href="#about">About</a>
      </nav>
      <a className="pill pill-cyan" href="#join">Partner with us</a>
    </header>
  );
}
