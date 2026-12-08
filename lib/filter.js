// Search, filter and sort for the browse page. Pure, so it is unit-tested.
export function filterTitles(all, { q = "", lang = "", genre = "", type = "", certified = "", sort = "trending" }) {
  const needle = q.trim().toLowerCase();
  let list = all.filter((t) =>
    (!needle || [t.name, t.director, ...t.cast].some((s) => s.toLowerCase().includes(needle))) &&
    (!lang || t.language === lang) &&
    (!genre || t.genres.includes(genre)) &&
    (!type || t.type === type) &&
    (!certified || t.certified)
  );
  const by = {
    trending: (a, b) => b.trending - a.trending,
    newest: (a, b) => b.released.localeCompare(a.released),
    critics: (a, b) => b.criticPct - a.criticPct,
    audience: (a, b) => b.audiencePct - a.audiencePct,
    az: (a, b) => a.name.localeCompare(b.name),
  }[sort] || ((a, b) => b.trending - a.trending);
  return list.sort(by);
}
