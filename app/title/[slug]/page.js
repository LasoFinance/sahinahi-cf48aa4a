import Link from "next/link";
import { notFound } from "next/navigation";
import { getTitle, getUserReviews, getMyRating } from "@/lib/catalog";
import { criticReviewsFor } from "@/lib/critics";
import { currentUser } from "@/lib/auth";
import { WIKI } from "@/data/posters";
import { Poster, Score, CertifiedBadge, VerdictGlyph } from "@/components/ui";
import { RateBox } from "@/components/client";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const t = await getTitle(slug);
  if (!t) return { title: "Not found" };
  return { title: `${t.name} (${t.year})`, description: `${t.name}: critics ${t.criticPct}% Sahi, audience ${t.audiencePct}% Sahi. ${t.synopsis}` };
}

const fmtDate = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function TitlePage({ params }) {
  const { slug } = await params;
  const t = await getTitle(slug);
  if (!t) notFound();
  const [user, reviews] = await Promise.all([currentUser(), getUserReviews(slug)]);
  const mine = user ? await getMyRating(user.id, slug) : null;
  const critics = criticReviewsFor(t);

  return (
    <article className="wrap title">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/browse">Browse</Link> <span aria-hidden="true">/</span> <Link href={`/browse?lang=${t.language}`}>{t.language}</Link>
      </nav>
      <div className="title-top">
        <div className="title-poster"><Poster title={t} /></div>
        <div className="title-main">
          <h1 className="title-name">{t.name}</h1>
          {t.certified && <CertifiedBadge />}
          <div className="title-scores">
            <Score label="Critics" pct={t.criticPct} verdict={t.criticVerdict} sahi={t.criticSahi} total={t.criticTotal} />
            <Score label="Audience" pct={t.audiencePct} verdict={t.audienceVerdict} sahi={t.audienceSahi} total={t.audienceTotal} noun="ratings" />
          </div>
          {!t.certified && <p className="gap muted">{t.certifiedGap}</p>}
          <p className="title-syn">{t.synopsis}</p>
          <dl className="facts">
            <div><dt>Language</dt><dd>{t.language}</dd></div>
            <div><dt>{t.type === "series" ? "Premiered" : "Released"}</dt><dd><time dateTime={t.released}>{fmtDate(t.released)}</time></dd></div>
            <div><dt>{t.type === "series" ? "Director" : "Director"}</dt><dd>{t.director}</dd></div>
            <div><dt>Genre</dt><dd>{t.genres.join(", ")}</dd></div>
            <div><dt>{t.type === "series" ? "Length" : "Runtime"}</dt><dd>{t.runtime}</dd></div>
            {t.platform && <div><dt>Streaming on</dt><dd>{t.platform}</dd></div>}
            <div className="facts-cast"><dt>Cast</dt><dd>{t.cast.join(", ")}</dd></div>
          </dl>
        </div>
      </div>

      <section className="block" id="rate">
        <h2>Sahi or Nahi?</h2>
        <RateBox slug={t.slug} name={t.name} signedIn={!!user} mine={mine} />
      </section>

      <div className="reviews">
        <section className="block">
          <h2>Critics <span className="muted">{t.criticSahi} Sahi · {t.criticTotal - t.criticSahi} Nahi</span></h2>
          <ul className="rlist">
            {critics.map((r, i) => (
              <li key={i} className="r">
                <VerdictGlyph verdict={r.verdict} size={20} />
                <div><p className="r-text">{r.text}</p><p className="r-by">{r.critic} · {r.outlet}</p></div>
              </li>
            ))}
          </ul>
          <p className="muted small">Seed critic panel for this demo, not quotes from real outlets.</p>
        </section>
        <section className="block">
          <h2>Audience <span className="muted">{t.userRatings} posted here · {t.audienceTotal} counted</span></h2>
          {reviews.length ? (
            <ul className="rlist">
              {reviews.map((r, i) => (
                <li key={i} className="r">
                  <VerdictGlyph verdict={r.verdict} size={20} />
                  <div>
                    {r.review ? <p className="r-text">{r.review}</p> : <p className="r-text muted">{r.verdict === "sahi" ? "Sahi" : "Nahi"}, no review.</p>}
                    <p className="r-by">@{r.username} · <time dateTime={new Date(r.updated_at).toISOString()}>{new Date(r.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</time></p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-inline">No one has posted a verdict here yet. The score starts from {t.audienceSeed[0]} seed ratings. <a href="#rate">Be the first.</a></p>
          )}
        </section>
      </div>
      {WIKI[t.slug] && <p className="muted small">Poster and facts: <a href={WIKI[t.slug]} rel="noopener">Wikipedia</a>.</p>}
    </article>
  );
}
