import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Serif } from "next/font/google";
import { draftRobots, facts } from "@/lib/shared/facts";
import { Evening } from "./Evening";
import { Field } from "./Field";
import { CopyCommand } from "./Install";
import s from "./three.module.css";

const serif = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--serif" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });

export const metadata: Metadata = {
  title: "TouchGrass · Look away",
  description: "A Mac menu bar app that tells you when to look away, and knows when to keep quiet.",
  robots: draftRobots,
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

const SETTINGS = [
  ["every", "20 minutes", "Of screen time. Change it to whatever you like."],
  ["for", "30 seconds", "Every third break is three minutes."],
  ["skipping", "up to you", "Any time, after five seconds, or not at all."],
  ["nudges", "off", "Until you want one. Blink, sit up, drink some water."],
  ["account", "none", "No telemetry, and no permission pop-ups either."],
  ["price", "free", "MIT licensed. It keeps itself up to date."],
] as const;

export default function AfterDarkPage() {
  return (
    <div className={`${s.page} ${serif.variable} ${mono.variable}`}>
      <a className={s.skip} href="#main">
        skip to content
      </a>
      <main id="main">
        <Evening>
          <header className={s.hero} data-at="top">
            <h1 className={s.title}>
              Look <span>away.</span>
            </h1>
            <div className={s.pitch}>
              <p>
                {facts.name} is a small thing in your Mac’s menu bar. Every 20 minutes it asks you to rest your eyes for
                30 seconds, unless you’re busy. It can tell.
              </p>
              <p className={s.actions}>
                <a className={s.get} href="#install">
                  download for mac
                </a>
                <a className={s.how} href="#evening">
                  how it behaves
                </a>
              </p>
            </div>
            <Field className={s.field} />
          </header>
        </Evening>

        <section className={s.settings} data-at="after" aria-labelledby="settings">
          <h2 id="settings" className={s.label}>
            out of the box
          </h2>
          <dl>
            {SETTINGS.map(([name, value, note]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  <strong>{value}</strong>
                  <span>{note}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="install" className={s.install} data-at="after" aria-labelledby="get">
          <h2 id="get" className={s.label}>
            install
          </h2>
          <div>
            <p className={s.big}>Paste one line into Terminal.</p>
            <CopyCommand />
            <details>
              <summary>Never opened Terminal? Every step, here</summary>
              <ol>
                <li>
                  Press <kbd>⌘</kbd> <kbd>Space</kbd>, type Terminal, press <kbd>Return</kbd>. A window with a blank line
                  opens.
                </li>
                <li>
                  Copy the line above, click the Terminal window, press <kbd>⌘</kbd> <kbd>V</kbd>, then <kbd>Return</kbd>.
                </li>
                <li>{facts.name} opens by itself. Look for the green mark in your menu bar.</li>
              </ol>
            </details>
            <p className={s.zip}>
              Or{" "}
              <a href={facts.zip} download>
                download the zip
              </a>
              . macOS will warn you that it can’t verify the app: it’s independently built, and Apple hasn’t notarised it.
              Allow it under System Settings → Privacy &amp; Security → Open Anyway.
            </p>
            <p className={s.needs}>
              Needs {facts.requirements}. The code is <a href={facts.github}>on GitHub</a>.
            </p>
          </div>
        </section>

        <footer className={s.end} data-at="long">
          <p className={s.endText}>
            Go touch grass. <span>Outside, shoes optional.</span>
          </p>
          <p className={s.endNote}>What it says when the long break comes round.</p>
          <Field className={s.fieldEnd} />
        </footer>
      </main>
    </div>
  );
}
