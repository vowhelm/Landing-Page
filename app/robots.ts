import type { MetadataRoute } from "next";

/**
 * robots.txt: the site is kept out of search engines and AI crawlers for now. Only the bots that build link
 * previews (when someone shares the link in a chat or post) may read it, so shares still show the title and image.
 * The page also sends "noindex" (meta tag and X-Robots-Tag header) for crawlers that ignore robots.txt.
 */
const LINK_PREVIEW_BOTS = [
  "facebookexternalhit", "Facebot", "WhatsApp", "Twitterbot", "LinkedInBot", "Slackbot-LinkExpanding",
  "TelegramBot", "Discordbot", "Pinterestbot", "SkypeUriPreview",
];

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: LINK_PREVIEW_BOTS, allow: "/" },
      { userAgent: "*", disallow: "/" },
    ],
  };
}
