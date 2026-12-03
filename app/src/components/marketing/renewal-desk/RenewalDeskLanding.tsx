import Image from "next/image";
import Link from "next/link";

import { Reveal } from "./Reveal";
import "@/styles/renewal-desk-landing.css";

const deskHref = "/dashboard/renewal-desk";
const pilotHref = "/contact";

export function RenewalDeskLanding() {
  return (
    <div className="renewal-landing">
      <a href="#main-content" className="rd-skip">
        Skip to content
      </a>

      <header className="rd-topbar">
        <div className="rd-container rd-topbar-inner">
          <Link href="/" className="rd-brand" aria-label="Reqflow home">
            <span className="rd-mark" aria-hidden="true">
              R
            </span>
            <span className="rd-brand-name">Reqflow</span>
            <span className="rd-desk-label">Renewal Desk</span>
          </Link>
          <Link href={deskHref} className="rd-top-link">
            Open the desk <span aria-hidden="true">&#8599;</span>
          </Link>
        </div>
      </header>

      <main id="main-content">
        <section className="rd-hero" aria-labelledby="rd-hero-title">
          <div className="rd-container">
            <p className="rd-mono-label">For fractional CFOs in France</p>
            <h1 id="rd-hero-title">
              Know what your clients will pay for again{" "}
              <span className="rd-pivot">before</span> it&apos;s too late to change it.
            </h1>
            <p className="rd-lede">
              The Renewal Desk puts each client&apos;s contract register and spend export into one
              review. See the amount, the last date to cancel, the clause you can quote, the person
              who decides, and the next step you approve.
            </p>
            <div className="rd-cta-row">
              <Link href={deskHref} className="rd-cta">
                Open the Renewal Desk
              </Link>
            </div>

            <div className="rd-hero-evidence" id="desk-evidence">
              <div className="rd-evidence-head">
                <span className="rd-evidence-stamp">France pilot / Sample data</span>
                <span className="rd-evidence-view">Two client files, one deadline</span>
              </div>
              <figure className="rd-evidence-figure">
                <div
                  className="rd-evidence-image-wrap"
                  role="group"
                  tabIndex={0}
                  aria-label="Product screenshot. Scroll horizontally on narrow screens to see the full client portfolio."
                >
                  <Image
                    src="/renewal-desk/portfolio-evidence-final.png"
                    alt="Renewal Desk client portfolio showing Atelier Martin with 2,400 euros annual spend and a 16 December 2026 notice deadline"
                    width={1240}
                    height={220}
                    priority
                    className="rd-evidence-image"
                  />
                </div>
                <figcaption className="rd-evidence-caption">
                  <span>Exhibit 01</span>
                  <span>Portfolio, working prototype</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="rd-section" aria-labelledby="rd-flow-title">
          <div className="rd-container">
            <div className="rd-section-head">
              <p className="rd-mono-label">How one client review works</p>
              <h2 id="rd-flow-title">One client at a time, with the deadline in view.</h2>
              <p className="rd-section-intro">
                The desk starts with files you already have. It does not ask a client to change how
                they pay or book.
              </p>
            </div>

            <ol className="rd-steps" role="list">
                <li className="rd-step">
                  <span className="rd-step-num">01</span>
                  <div>
                    <h3>Bring one client&apos;s files.</h3>
                    <p>
                      A contract register and a spend export are parsed in the browser. Reqflow
                      reads CSV, XLSX, XLS and JSON files. Nothing is uploaded to a server.
                    </p>
                  </div>
                </li>
                <li className="rd-step">
                  <span className="rd-step-num">02</span>
                  <div>
                    <h3>Read what matched and what did not.</h3>
                    <p>
                      Each renewal shows the amount, the notice deadline, a verification state, and
                      the exact clause location. If the signed agreement is missing, the desk says
                      it cannot verify instead of guessing.
                    </p>
                  </div>
                </li>
                <li className="rd-step">
                  <span className="rd-step-num">03</span>
                  <div>
                    <h3>Assign the decision.</h3>
                    <p>
                      Choose keep, cut or renegotiate, name the owner, and write the reason. Reqflow
                      drafts the next step. You approve it internally. Nothing is sent to a vendor,
                      cancelled, or paid from the desk.
                    </p>
                  </div>
                </li>
            </ol>

            <Reveal className="rd-proof">
              <figure className="rd-shot">
                <div className="rd-shot-bar">
                  <span>Clause evidence</span>
                  <span>Sample register text, not a parsed PDF</span>
                </div>
                <div
                  className="rd-shot-scroll"
                  role="group"
                  tabIndex={0}
                  aria-label="Product screenshot. Scroll horizontally on narrow screens to see the full view."
                >
                  <Image
                    src="/renewal-desk/renewal-desk-document-viewer.png"
                    alt="Source document viewer showing the verbatim notice clause beside the renewal"
                    width={1280}
                    height={800}
                    className="rd-shot-image"
                  />
                </div>
                <figcaption className="rd-caption">
                  The clause you can quote, beside the date that closes the choice.
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </section>

        <section className="rd-window" aria-labelledby="rd-window-title">
          <div className="rd-container">
            <p className="rd-mono-label">Built around the notice window</p>
            <h2 id="rd-window-title">The date that matters is not the renewal date.</h2>

            <Reveal className="rd-window-figure">
              <div
                className="rd-timeline"
                role="img"
                aria-label="The notice deadline comes before the renewal date. The space between is the window to decide."
              >
                <div className="rd-timeline-rail">
                  <span className="rd-timeline-fill" />
                </div>
                <div className="rd-timeline-ends">
                  <div className="rd-timeline-point">
                    <span className="rd-timeline-mark rd-timeline-mark-alert" aria-hidden="true" />
                    <span className="rd-timeline-name">Notice deadline</span>
                    <span className="rd-timeline-sub">When the choice ends</span>
                  </div>
                  <div className="rd-timeline-point rd-timeline-point-end">
                    <span className="rd-timeline-mark" aria-hidden="true" />
                    <span className="rd-timeline-name">Renewal date</span>
                    <span className="rd-timeline-sub">When the charge continues</span>
                  </div>
                </div>
                <p className="rd-timeline-note">Your window to decide</p>
              </div>
            </Reveal>

            <p className="rd-window-note">
              The desk puts the deadline beside the verbatim clause and its source filename, so you
              can act while a decision still exists. It is a review desk for French fractional CFOs
              who manage tools across several clients. It sits beside the payment and accounting
              setup your clients already use.
            </p>
          </div>
        </section>

        <section className="rd-pilot" aria-labelledby="rd-pilot-title">
          <div className="rd-container rd-pilot-grid">
            <div>
              <p className="rd-mono-label">A small pilot, on purpose</p>
              <h2 id="rd-pilot-title">The test starts with five French fractional CFOs.</h2>
            </div>
            <div className="rd-pilot-text">
              <p className="rd-pilot-figure">EUR 250</p>
              <p>
                One renewal audit for one client costs EUR 250. Two paying audits and one request
                for a second client decide whether the portfolio rolls out commercially.
              </p>
              <p>
                No CFO has been contacted and no payment has been received, so this is a validation
                test, not demand proof.
              </p>
            </div>
          </div>
        </section>

        <section className="rd-final" aria-labelledby="rd-final-title">
          <div className="rd-container">
            <p className="rd-mono-label">Open the desk</p>
            <h2 id="rd-final-title">Start with one client.</h2>
            <p className="rd-final-copy">
              Bring the register, bring the spend export, and see what becomes unavoidable before
              the notice window closes.
            </p>
            <div className="rd-cta-row">
              <Link href={deskHref} className="rd-cta">
                Open the Renewal Desk
              </Link>
              <Link href={pilotHref} className="rd-cta rd-cta-quiet">
                Ask about a pilot audit
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="rd-footer">
        <div className="rd-container rd-footer-inner">
          <div>
            <span className="rd-footer-brand">Reqflow</span>
            <p>Renewal Desk for French fractional CFOs. Review, decide, approve.</p>
          </div>
          <nav className="rd-footer-links" aria-label="Footer">
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/cookies">Cookies</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
