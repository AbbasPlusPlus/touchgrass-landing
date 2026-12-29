import type { Metadata, Viewport } from "next";
import { Bowlby_One, Familjen_Grotesk } from "next/font/google";
import { AppleLogo, GitHubMark } from "@/components/icons";
import { draftRobots, facts } from "@/lib/shared/facts";
import { Afternoon } from "./Afternoon";
import { CopyCommand } from "./Install";
import { Sprout } from "./Sprout";
import { BreakButton, Controls, Counter, StareProvider } from "./Stare";
import s from "./two.module.css";

const bowlby = Bowlby_One({ weight: "400", subsets: ["latin"], variable: "--bowlby" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--familjen" });

export const metadata: Metadata = {
  title: "TouchGrass · You’ve been staring at this page",
  description: "A Mac menu bar app that makes you look away before the grass gets too long.",
  robots: draftRobots,
};

export const viewport: Viewport = { themeColor: "#12803f", colorScheme: "dark" };

export default function OvergrownPage() {
  return (
    <div className={`${s.page} ${bowlby.variable} ${familjen.variable}`}>
      <StareProvider>
        <a className={s.skip} href="#main">
          Skip to content
        </a>
        <main id="main" className={s.main}>
          <header className={s.hero}>
            <nav className={s.nav} aria-label="Main">
              <a className={s.brand} href="#main">
                <span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/mark.svg" alt="" width={36} height={36} />
                </span>
                {facts.name}
              </a>
              <a className={s.navlink} href={facts.github}>
                <GitHubMark /> GitHub
              </a>
            </nav>
            <h1 className={s.title}>
              You’ve been staring at this page for <span className="sr-only">a while now.</span>
              <Counter />
            </h1>
            <div className={s.pitch}>
              <p>
                The grass has noticed. {facts.name} does the same job from your Mac’s menu bar, only politely: after 20
                minutes of screen time it asks you to look away for 30 seconds. This page is less patient.
              </p>
              <div className={s.actions}>
                <a className={s.first} href="#install">
                  <AppleLogo /> Download for Mac
                </a>
                <BreakButton className={s.second}>Take a break, cut the grass</BreakButton>
              </div>
            </div>
          </header>

          <section className={s.section} aria-labelledby="afternoon">
            <h2 id="afternoon" className={s.h2}>
              An afternoon, measured in grass
            </h2>
            <Afternoon />
          </section>

          <section className={s.section} aria-labelledby="strict">
            <h2 id="strict" className={s.h2}>
              How firm should it be?
            </h2>
            <dl className={s.strict}>
              <div>
                <dt>Casual</dt>
                <dd>Skip any time.</dd>
              </div>
              <div>
                <dt>Balanced</dt>
                <dd>Skip after five seconds of thinking about it.</dd>
              </div>
              <div>
                <dt>Hardcore</dt>
                <dd>There is no skip button.</dd>
              </div>
            </dl>
          </section>

          <section className={`${s.section} ${s.small}`} aria-labelledby="sprout">
            <Sprout />
            <div>
              <h2 id="sprout" className={s.h2}>
                There’s also a sprout
              </h2>
              <p>
                It pops up to remind you to blink, sit up, or whatever else you tell it to. It keeps quiet until you switch it on.
              </p>
              <p>
                No account. No telemetry. macOS never has to ask you for a permission. The code is open, so you can check.
              </p>
            </div>
          </section>

          <section id="install" className={s.section} aria-labelledby="get">
            <h2 id="get" className={s.h2}>
              Get it, then get out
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
                <h3>Or download the zip</h3>
                <p>
                  <a href={facts.zip} download>
                    Get the zip
                  </a>
                  . macOS will warn you that it can’t verify the app, because it’s independently built and Apple hasn’t
                  notarised it. Allow it in System Settings, Privacy &amp; Security, Open Anyway.
                </p>
              </div>
            </div>
            <p className={s.req}>
              Free, for {facts.requirements}. It updates itself. <a href={facts.github}>Read the code on GitHub</a>.
            </p>
          </section>

          <footer className={s.end}>
            <p>That’s the whole page.</p>
            <p>You can stop looking at it now.</p>
          </footer>
        </main>
        <Controls />
      </StareProvider>
    </div>
  );
}
