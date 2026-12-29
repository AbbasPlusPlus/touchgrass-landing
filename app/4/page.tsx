import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { AppleLogo } from "@/components/icons";
import { draftRobots, facts } from "@/lib/shared/facts";
import { Afternoon } from "./Afternoon";
import { Field } from "./Field";
import { CopyCommand } from "./Install";
import { TryBreak } from "./TryBreak";
import s from "./four.module.css";

const serif = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--serif" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });

export const metadata: Metadata = {
  title: "TouchGrass · Go touch grass",
  description: "A Mac menu bar app that asks you to look away from the screen, and knows when not to.",
  robots: draftRobots,
};

export const viewport: Viewport = { themeColor: "#8fcdf0", colorScheme: "light" };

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
      The code is on <a href={facts.github}>GitHub</a> under the MIT licence. It keeps itself up to date.
    </>,
  ],
];

export default function AfternoonPage() {
  return (
    <div className={`${s.page} ${serif.variable} ${mono.variable}`}>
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
                {facts.name} lives in your Mac’s menu bar. Every 20 minutes of screen time it asks you to look away for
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
                    <li>{facts.name} opens by itself. Look for the green mark in your menu bar.</li>
                  </ol>
                </details>
              </div>
              <div>
                <h3>
                  Or{" "}
                  <a href={facts.zip} download>
                    take the zip
                  </a>
                </h3>
                <p>
                  macOS will warn you that it can’t verify the app. It’s independently built and Apple hasn’t notarised
                  it. To allow it: System Settings, Privacy &amp; Security, Open Anyway.
                </p>
                <p>Needs {facts.requirements}.</p>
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
    </div>
  );
}
