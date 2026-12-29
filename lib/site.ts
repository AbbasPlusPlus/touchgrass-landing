/** Links and facts, in one place. No version number: the download link always serves the newest. */
export const site = {
  name: "TouchGrass",
  tagline: "A break reminder for macOS that gives your eyes a moment to relax and refocus.",
  url: "https://grass.mohammadabbas.com",
  github: "https://github.com/AbbasPlusPlus/touchgrass",
  /** GitHub's `latest/download` alias always serves the newest release's asset, so this
   *  link stays correct across releases without touching the site. */
  download: "https://github.com/AbbasPlusPlus/touchgrass-releases/releases/latest/download/TouchGrass.zip",
  /** Terminal downloads carry no quarantine flag, so this route skips the Gatekeeper warning. */
  curl: "curl -fsSL https://raw.githubusercontent.com/AbbasPlusPlus/touchgrass-releases/main/install.sh | sh",
  /** From the app: LSMinimumSystemVersion is 15.0, and releases are built for Apple silicon only. */
  requirements: "macOS 15 or newer, Apple silicon",
} as const;

/**
 * Where the site is actually served from. Vercel sets `VERCEL_PROJECT_PRODUCTION_URL`
 * to the project's production domain at build time, so absolute URLs (og:image,
 * canonical, JSON-LD) point at somewhere that resolves. It flips to `touchgrass.app`
 * on its own once that domain is attached to the project.
 */
export const deployedUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : site.url;
