import type { Metadata, Viewport } from "next";
import { Fraunces, Gabarito } from "next/font/google";
import { AppleLogo, GitHubMark } from "@/components/icons";
import { draftRobots, facts } from "@/lib/shared/facts";
import { BreakFace, CursorPill, NotchCard } from "./AppPieces";
import { CopyCommand } from "./Install";
import { Lawn } from "./Lawn";
import { Moments } from "./Moments";
import { TryBreak } from "./TryBreak";
import s from "./one.module.css";
import p from "./pieces.module.css";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--gabarito" });
/** The app sets its own break screen in Fraunces, so its pieces here do too. */
const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--app-serif", preload: false });

export const metadata: Metadata = {
  title: "TouchGrass · Go touch grass",
  description: "A Mac menu bar app that asks you to look away from the screen, and knows when not to.",
  robots: draftRobots,
};

export const viewport: Viewport = { themeColor: "#9fd6f3", colorScheme: "light" };

export default function DaylightPage() {
  return (
    <div className={`${s.page} ${gabarito.variable} ${fraunces.variable}`}>
      <a className={s.skip} href="#main">
        Skip to content
      </a>

      <main id="main">
        <header className={s.hero}>
          <nav className={s.nav} aria-label="Main">
            <a className={s.brand} href="#main">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/mark.svg" alt="" width={34} height={34} />
              {facts.name}
            </a>
            <a className={s.navlink} href={facts.github}>
              <GitHubMark /> GitHub
            </a>
          </nav>

          <h1 className={s.title}>
            Go <span>touch</span> <span>grass.</span>
          </h1>

          <div className={s.pitch}>
            <p>
              {facts.name} lives in your Mac’s menu bar. Every 20 minutes of screen time it asks you to look away for
              30 seconds. It knows not to ask during a call.
            </p>
            <div className={s.actions}>
              <a className={s.first} href="#install">
                <AppleLogo /> Download for Mac
              </a>
              <TryBreak />
            </div>
          </div>

          <Lawn className={s.lawn} />
          <p className={s.touch}>You can touch this. It doesn’t count.</p>
        </header>

        <section className={s.busy} aria-labelledby="busy">
          <h2 id="busy" className={s.h2}>
            It can tell when you’re busy.
          </h2>
          <Moments />
        </section>

        <section className={s.arrive} aria-labelledby="arrive">
          <h2 id="arrive" className={s.h2}>
            Nothing jumps out at you.
          </h2>
          {/* One desktop, read left to right: a minute before, ten seconds before, the break. */}
          <div className={s.scene}>
            <div className={p.desk} aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <div className={p.pane} aria-hidden="true" />
            <div className={s.partA}>
              <NotchCard seconds={60}>
                <span>
                  <small>zz</small> 1m
                </span>
                <span>
                  <small>zz</small> 5m
                </span>
                <span data-main>Start</span>
              </NotchCard>
            </div>
            <div className={s.partB}>
              <svg className={p.arrow} viewBox="0 0 20 28" aria-hidden="true">
                <path d="M2 1.5v21l5-4.6 3.4 7.6 3.6-1.6-3.3-7.4h6.8z" />
              </svg>
              <CursorPill>Starting break in 10</CursorPill>
            </div>
            <div className={s.partC}>
              <BreakFace time="14:20" left="00:30" />
            </div>
          </div>
          <ol className={s.steps}>
            <li>
              <h3>A minute before</h3>
              <p>A card slips out from the top of the screen. Snooze it, or start early if you’re keen.</p>
            </li>
            <li>
              <h3>Ten seconds before</h3>
              <p>A small note follows your pointer, where you’re already looking.</p>
            </li>
            <li>
              <h3>Then it frosts over</h3>
              <p>
                Thirty seconds, then your work is back exactly as you left it. Every third break is a proper one: three
                minutes, on your feet.
              </p>
            </li>
          </ol>
        </section>

        <section className={s.facts} aria-labelledby="facts">
          <h2 id="facts" className={s.h2}>
            The small print is good news.
          </h2>
          <dl>
            <div>
              <dt>Nothing to sign up for</dt>
              <dd>No account, no telemetry, and macOS never has to ask you for a permission.</dd>
            </div>
            <div>
              <dt>As strict as you like</dt>
              <dd>
                Casual lets you skip any time. Balanced makes you wait five seconds first. Hardcore has no skip button.
              </dd>
            </div>
            <div>
              <dt>Your hours, your timings</dt>
              <dd>Change how often, how long and which days. Add nudges to blink, sit up or drink some water.</dd>
            </div>
            <div>
              <dt>Free and open</dt>
              <dd>
                The code is on <a href={facts.github}>GitHub</a> under the MIT licence. It keeps itself up to date.
              </dd>
            </div>
          </dl>
        </section>

        <section id="install" className={s.install} aria-labelledby="get">
          <div className={s.installText}>
            <h2 id="get" className={s.h2}>
              Right. Off you go.
            </h2>
            <div className={s.ways}>
              <div className={s.way}>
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
              <div className={s.way}>
                <h3>Or take the zip</h3>
                <p>
                  <a className={s.zip} href={facts.zip} download>
                    Download the zip
                  </a>
                </p>
                <p>
                  macOS will warn you that it can’t verify the app. It’s independently built and Apple hasn’t notarised it.
                  To allow it: System Settings, Privacy &amp; Security, Open Anyway.
                </p>
              </div>
            </div>
            <p className={s.req}>Needs {facts.requirements}.</p>
          </div>
          <Lawn className={s.lawnEnd} />
        </section>
      </main>
    </div>
  );
}
