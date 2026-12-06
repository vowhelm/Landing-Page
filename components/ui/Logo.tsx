/* Logos are used exactly as supplied in design/assets (dark versions; the site is dark only). */
/* eslint-disable @next/next/no-img-element */
export function Wordmark({ height = 22, className = "" }: { height?: number; className?: string }) {
  return (
    <img className={className} src="/brand/wordmark-dark.png" alt="VoWHELM" width={642} height={74} style={{ height, width: "auto", display: "block" }} />
  );
}

export function Mark({ height = 52 }: { height?: number }) {
  return <img src="/brand/mark-dark.png" alt="" width={83} height={129} style={{ height, width: "auto", display: "block" }} />;
}
