import "./globals.css";
import Link from "next/link";
import { Fraunces, Hanken_Grotesk, Tiro_Devanagari_Hindi } from "next/font/google";
import { currentUser } from "@/lib/auth";
import { SignOut } from "@/components/client";

const display = Fraunces({ subsets: ["latin"], variable: "--f-display", axes: ["opsz", "SOFT"], display: "swap" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-body", display: "swap" });
const dev = Tiro_Devanagari_Hindi({ subsets: ["devanagari", "latin"], weight: "400", variable: "--f-dev", display: "swap" });

export const metadata = {
  title: { default: "SahiNahi: Sahi or Nahi? Indian films and OTT, scored", template: "%s | SahiNahi" },
  description: "Critic and audience Sahi% for Indian films and OTT series in Hindi, Tamil, Telugu, Malayalam, Kannada, Bengali and Marathi.",
};

export const viewport = { themeColor: "#F3EDE2", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }) {
  const user = await currentUser();
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${dev.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="masthead">
          <div className="wrap mast-inner">
            <Link href="/" className="wordmark" aria-label="SahiNahi home">
              <span className="wm-latin">Sahi<span className="wm-slash">/</span>Nahi</span>
              <span className="wm-dev" lang="hi">सही / नहीं</span>
            </Link>
            <form className="mast-search" action="/browse" method="get" role="search">
              <label className="sr" htmlFor="q">Search titles, cast or director</label>
              <input id="q" name="q" type="search" placeholder="Search titles, cast, director" />
            </form>
            <nav className="mast-nav" aria-label="Main">
              <Link href="/browse">Browse</Link>
              {user ? (
                <span className="mast-user"><span className="muted">@{user.username}</span> <SignOut /></span>
              ) : (
                <Link href="/account">Sign in</Link>
              )}
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="foot">
          <div className="wrap foot-inner">
            <p><strong>How scores work.</strong> Every review is Sahi (fresh) or Nahi (rotten). A score is the share of Sahi reviews. A title is <strong>Certified Sahi</strong> when critics are at 75% or more from at least 8 reviews and the audience is at 70% or more from at least 10 ratings.</p>
            <p className="muted">Critic reviews and starting audience counts are seed data written for this demo to follow each title&apos;s broad reception; they are not quotes from real critics or outlets. Audience scores include every verdict posted here. Posters come from each title&apos;s Wikipedia article. <a href="/source">Source code and README</a>.</p>
          </div>
        </footer>
        <script src="https://opensolid.ai/badge.js?site=sahinahi-cf48aa4a" async></script>
      </body>
    </html>
  );
}
