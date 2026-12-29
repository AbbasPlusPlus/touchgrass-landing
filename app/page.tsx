import type { ReactNode } from "react";
import { Afternoon } from "@/components/Afternoon";
import { CopyCommand } from "@/components/CopyCommand";
import { Field } from "@/components/Field";
import { TryBreak } from "@/components/TryBreak";
import { AppleLogo } from "@/components/icons";
import { deployedUrl, site } from "@/lib/site";
import s from "./page.module.css";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: site.name,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "macOS 15",
  description: site.tagline,
  url: deployedUrl,
  downloadUrl: site.download,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const PRINT: [string, string, ReactNode][] = [
  ["Every", "20 minutes", "Of screen time. Change how often, how long and which days."],
  ["For", "30 seconds", "Every third break is a proper one: three minutes, on your feet."],
  [
    "Strictness",
    "as you like",
    "Casual lets you skip any time. Balanced makes you wait five seconds first. Hardcore has no skip button.",
  ],
  ["Films", "win", "So does a fullscreen game. It waits for both."],
  ["Nudges", "off", "Until you want one to blink, sit up or drink some water."],
  ["Account", "none", "Nothing to sign up for, no telemetry, and macOS never has to ask you for a permission."],
  [
    "Price",
    "free",
    <>
      The code is on <a href={site.github}>GitHub</a> under the MIT licence. It keeps itself up to date.
    </>,
  ],
];

export default function Page() {
  return (
    <div className={s.page}>
      <a className={s.skip} href="#main">
        Skip to content
      </a>
      <main id="main">
        <Afternoon>
          <header className={s.hero} data-at="top">
            <Field className={s.field} />
            <h1 className={s.title}>
              Go touch <span>grass.</span>
            </h1>
            <div className={s.pitch}>
              <p>
                {site.name} lives in your Mac’s menu bar. Every 20 minutes of screen time it asks you to look away for
                30 seconds. It knows not to ask during a call.
              </p>
              <div className={s.actions}>
                <a className={s.get} href="#install">
                  <AppleLogo /> Download for Mac
                </a>
                <TryBreak />
              </div>
            </div>
            <p className={s.touch}>You can touch this. It doesn’t count.</p>
          </header>
        </Afternoon>

        <section className={s.settings} data-at="after" aria-labelledby="print">
          <h2 id="print" className={s.big}>
            The small print is good news.
          </h2>
          <dl>
            {PRINT.map(([name, value, note]) => (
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

        <div className={s.sky}>
          <section id="install" className={s.install} data-at="after" aria-labelledby="get">
            <h2 id="get" className={s.big}>
              Right. Off you go.
            </h2>
            <div className={s.ways}>
              <div>
                <h3>Paste this into Terminal</h3>
                <CopyCommand />
                <details>
                  <summary>Never opened Terminal? Here’s every step</summary>
                  <ol>
                    <li>
                      Press <kbd>⌘</kbd> <kbd>Space</kbd>, type Terminal, press <kbd>Return</kbd>. A window with a blank
                      line opens.
                    </li>
                    <li>
                      Copy the line above, click the Terminal window, press <kbd>⌘</kbd> <kbd>V</kbd>, then{" "}
                      <kbd>Return</kbd>.
                    </li>
                    <li>{site.name} opens by itself. Look for the green mark in your menu bar.</li>
                  </ol>
                </details>
              </div>
              <div>
                <h3>
                  Or{" "}
                  <a href={site.download} download>
                    take the zip
                  </a>
                </h3>
                <p>
                  macOS will warn you that it can’t verify the app. It’s independently built and Apple hasn’t notarised
                  it. To allow it: System Settings, Privacy &amp; Security, Open Anyway.
                </p>
                <p>Needs {site.requirements}.</p>
              </div>
            </div>
          </section>

          <footer className={s.end} data-at="long">
            <p className={s.endText}>Outside, shoes optional.</p>
            <p className={s.endNote}>What it says when the long break comes round.</p>
            <Field className={s.fieldEnd} />
          </footer>
        </div>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
