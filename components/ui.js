import Link from "next/link";

export function VerdictGlyph({ verdict, size = 28 }) {
  if (!verdict) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="glyph">
        <circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
      </svg>
    );
  }
  const sahi = verdict === "sahi";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={`glyph ${verdict}`}>
      <circle cx="16" cy="16" r="15" fill="currentColor" />
      {sahi ? (
        <path d="M9.5 16.5l4.5 4.5 8.5-9.5" fill="none" stroke="#F3EDE2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M11 11l10 10M21 11L11 21" fill="none" stroke="#F3EDE2" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function Score({ label, pct, verdict, sahi, total, size = "lg", noun = "reviews" }) {
  return (
    <div className={`score score-${size}`}>
      <div className="score-row">
        <VerdictGlyph verdict={verdict} size={size === "lg" ? 34 : 18} />
        <span className="score-pct">{pct === null ? "--" : pct}<span className="pct-sign">%</span></span>
      </div>
      <div className="score-label">
        <strong>{label}</strong>
        {size === "lg" && <span>{sahi} Sahi of {total} {noun}</span>}
      </div>
      {size === "lg" && pct !== null && (
        <div className="split" role="img" aria-label={`${pct}% Sahi, ${100 - pct}% Nahi`}>
          <span className="split-sahi" style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

export function CertifiedBadge({ small = false }) {
  return (
    <span className={`cert ${small ? "cert-sm" : ""}`} title="Certified Sahi: critics 75%+ from 8+ reviews and audience 70%+ from 10+ ratings">
      <span className="cert-dev" lang="hi">सही</span>
      <span>Certified Sahi</span>
    </span>
  );
}

export function Poster({ title, className = "" }) {
  if (title.poster) {
    return (
      <img className={`poster ${className}`} src={title.poster} alt={`${title.name} poster`} loading="lazy" decoding="async" />
    );
  }
  return (
    <div className={`poster poster-fallback ${className}`} role="img" aria-label={`${title.name} (no poster)`}>
      <span className="pf-lang">{title.language}</span>
      <span className="pf-name">{title.name}</span>
      <span className="pf-year">{title.year}{title.platform ? ` · ${title.platform}` : ""}</span>
    </div>
  );
}

export function TitleCard({ t, rank }) {
  return (
    <Link href={`/title/${t.slug}`} className="card">
      <div className="card-poster">
        <Poster title={t} />
        {rank && <span className="card-rank">{rank}</span>}
        {t.certified && <CertifiedBadge small />}
      </div>
      <div className="card-body">
        <h3 className="card-name">{t.name}</h3>
        <p className="card-meta">{t.year} · {t.language}{t.type === "series" ? " · Series" : ""}</p>
        <div className="card-scores">
          <Score label="Critics" size="sm" pct={t.criticPct} verdict={t.criticVerdict} />
          <Score label="Audience" size="sm" pct={t.audiencePct} verdict={t.audienceVerdict} />
        </div>
      </div>
    </Link>
  );
}

export function Shelf({ title, href, items, ranked = false, note }) {
  return (
    <section className="shelf">
      <header className="shelf-head">
        <h2>{title}</h2>
        {note && <p className="shelf-note">{note}</p>}
        {href && <Link href={href} className="shelf-more">See all</Link>}
      </header>
      <div className="shelf-row">
        {items.map((t, i) => <TitleCard key={t.slug} t={t} rank={ranked ? i + 1 : null} />)}
      </div>
    </section>
  );
}
