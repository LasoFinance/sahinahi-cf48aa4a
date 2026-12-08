import Link from "next/link";
import { getCatalog } from "@/lib/catalog";
import { LANGUAGES } from "@/data/titles";
import { Poster, Score, CertifiedBadge, Shelf } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Home() {
  const all = await getCatalog();
  const trending = [...all].sort((a, b) => b.trending - a.trending);
  const lead = trending[0];
  const newest = [...all].sort((a, b) => b.released.localeCompare(a.released)).slice(0, 10);
  const certified = all.filter((t) => t.certified).sort((a, b) => b.criticPct - a.criticPct || b.audiencePct - a.audiencePct);
  const series = all.filter((t) => t.type === "series");
  const split = all.filter((t) => Math.abs(t.criticPct - t.audiencePct) >= 25);
  const counts = Object.fromEntries(LANGUAGES.map((l) => [l, all.filter((t) => t.language === l).length]));

  return (
    <div className="wrap">
      <section className="lead">
        <Link href={`/title/${lead.slug}`} className="lead-poster"><Poster title={lead} /></Link>
        <div className="lead-copy">
          <h1 className="lead-title"><Link href={`/title/${lead.slug}`}>{lead.name}</Link></h1>
          <p className="lead-meta"><strong>No. 1 trending</strong> · {lead.language} · {lead.year} · {lead.genres.join(", ")} · dir. {lead.director}</p>
          <p className="lead-syn">{lead.synopsis}</p>
          <div className="lead-scores">
            <Score label="Critics" pct={lead.criticPct} verdict={lead.criticVerdict} sahi={lead.criticSahi} total={lead.criticTotal} />
            <Score label="Audience" pct={lead.audiencePct} verdict={lead.audienceVerdict} sahi={lead.audienceSahi} total={lead.audienceTotal} noun="ratings" />
          </div>
          {lead.certified && <CertifiedBadge />}
        </div>
        <div className="lead-side">
          <p className="lead-list-head"><span>Also trending</span><span>Critics</span></p>
          <ol className="lead-list" aria-label="Also trending">
          {trending.slice(1, 6).map((t, i) => (
            <li key={t.slug}>
              <Link href={`/title/${t.slug}`}>
                <span className="ll-rank">{i + 2}</span>
                <span className="ll-name">{t.name}<span className="ll-meta">{t.language} · {t.year}</span></span>
                <span className={`ll-pct ${t.criticVerdict}`}>{t.criticPct}%</span>
              </Link>
            </li>
          ))}
        </ol>
        </div>
      </section>

      <Shelf title="Trending" href="/browse?sort=trending" items={trending.slice(0, 12)} ranked />
      <Shelf title="New releases" href="/browse?sort=newest" items={newest} />
      <Shelf title="Certified Sahi" href="/browse?certified=1" items={certified} note="Critics 75%+ and audience 70%+, with enough reviews to count." />
      <Shelf title="On OTT: series" href="/browse?type=series" items={series} />
      {split.length > 0 && <Shelf title="Critics and audiences disagree" items={split} note="At least 25 points apart." />}

      <section className="langs">
        <h2>Browse by language</h2>
        <ul>
          {LANGUAGES.map((l) => (
            <li key={l}><Link href={`/browse?lang=${l}`}><span>{l}</span><span className="muted">{counts[l]} titles</span></Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
