/**
 * The page loader: a small "golden hour" dial. Sixty minute marks round the VoWHELM mark light up clockwise as the
 * page and its 3D scene load, while a point of light circles them; when everything is ready the dial sends out one
 * signal ring and the page appears.
 *
 * Plain inline SVG and CSS (styles: "loader" in globals.css), so it shows with the first paint. It is only visible
 * while <html> has the class "loading", set by lib/loaderHead.ts; the steps come from lib/loader.ts.
 */
const ticks = <circle cx="50" cy="50" r="42" pathLength={60} />;

export function Loader() {
  return (
    <div className="loader" role="status" data-lenis-prevent="">
      <div className="ld-dial">
        <i className="ld-ring" />
        <svg className="ld-ticks" viewBox="0 0 100 100" aria-hidden="true">{ticks}</svg>
        <svg className="ld-ticks ld-lit" viewBox="0 0 100 100" aria-hidden="true">{ticks}</svg>
        <i className="ld-hand" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/mark-dark.png" alt="" width={21} height={33} />
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
