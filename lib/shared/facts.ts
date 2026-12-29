import { site } from "@/lib/site";

/**
 * What the three landing-page drafts (/1, /2, /3) have in common: links and facts.
 * Checked against the app at v1.4.2 (TGCore/Settings.swift, README, Info.plist).
 * No version number here on purpose: the download link always serves the newest release.
 */
export const facts = {
  name: site.name,
  github: site.github,
  zip: site.download,
  /** Terminal downloads carry no quarantine flag, so this route skips the Gatekeeper warning. */
  curl: "curl -fsSL https://raw.githubusercontent.com/AbbasPlusPlus/touchgrass-releases/main/install.sh | sh",
  /** LSMinimumSystemVersion is 15.0; the release is built for Apple silicon only. */
  requirements: "macOS 15 or newer, Apple silicon",
} as const;

/** Every draft is a draft: keep all of them out of search results. */
export const draftRobots = { index: false, follow: false } as const;
