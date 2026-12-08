import Link from "next/link";
import { getCatalog, ALL_GENRES } from "@/lib/catalog";
import { LANGUAGES } from "@/data/titles";
import { TitleCard } from "@/components/ui";
import { AutoSubmit } from "@/components/client";
import { filterTitles } from "@/lib/filter";

export const dynamic = "force-dynamic";
export const metadata = { title: "Browse" };

const SORTS = { trending: "Trending", newest: "Newest", critics: "Critic Sahi%", audience: "Audience Sahi%", az: "A to Z" };

export default async function Browse({ searchParams }) {
  const sp = await searchParams;
  const f = {
    q: typeof sp.q === "string" ? sp.q.slice(0, 80) : "",
    lang: LANGUAGES.includes(sp.lang) ? sp.lang : "",
    genre: ALL_GENRES.includes(sp.genre) ? sp.genre : "",
    type: ["film", "series"].includes(sp.type) ? sp.type : "",
    certified: sp.certified === "1" ? "1" : "",
    sort: SORTS[sp.sort] ? sp.sort : "trending",
  };
  const all = await getCatalog();
  const list = filterTitles(all, f);
  const active = f.q || f.lang || f.genre || f.type || f.certified;

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>{f.lang ? `${f.lang} titles` : f.q ? `Results for “${f.q}”` : "Browse"}</h1>
        <p className="muted">{list.length} of {all.length} titles</p>
      </header>
      <AutoSubmit className="filters">
        <label className="f-q"><span>Search</span><input type="search" name="q" defaultValue={f.q} placeholder="Title, cast or director" /></label>
        <label><span>Language</span>
          <select name="lang" defaultValue={f.lang}><option value="">All languages</option>{LANGUAGES.map((l) => <option key={l}>{l}</option>)}</select>
        </label>
        <label><span>Genre</span>
          <select name="genre" defaultValue={f.genre}><option value="">All genres</option>{ALL_GENRES.map((g) => <option key={g}>{g}</option>)}</select>
        </label>
        <label><span>Type</span>
          <select name="type" defaultValue={f.type}><option value="">Films and series</option><option value="film">Films</option><option value="series">Series</option></select>
        </label>
        <label><span>Sort</span>
          <select name="sort" defaultValue={f.sort}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <label className="f-check"><input type="checkbox" name="certified" value="1" defaultChecked={!!f.certified} /> <span>Certified Sahi only</span></label>
        <div className="f-actions">
          <button className="btn" type="submit">Apply</button>
          {active && <Link href="/browse" className="linkbtn">Clear</Link>}
        </div>
      </AutoSubmit>
      {list.length ? (
        <div className="grid">{list.map((t) => <TitleCard key={t.slug} t={t} />)}</div>
      ) : (
        <div className="empty">
          <p>Nothing matches those filters.</p>
          <Link href="/browse" className="btn">Show all titles</Link>
        </div>
      )}
    </div>
  );
}
