const GENERIC = new Set(['pvt','ltd','india']);
export const norm = s => String(s).toLowerCase().replace(/\bprivate\b/g,'pvt').replace(/\blimited\b/g,'ltd').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const compact = s => s.toUpperCase().replace(/[^A-Z0-9]/g,'');

// Damerau-Levenshtein (adjacent swaps cost 1)
export function distance(a, b) {
  let prev2 = [], prev = Array.from({length: b.length+1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j]+1, cur[j-1]+1, prev[j-1] + (a[i-1] !== b[j-1]));
      if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) cur[j] = Math.min(cur[j], prev2[j-2]+1);
    }
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}
function wordScore(q, w) {
  if (q === w) return 1;
  if (q.length >= 2 && w.startsWith(q)) return .9;
  if (q.length < 4) return 0;
  const max = q.length < 8 ? 1 : 2;
  const d = Math.min(distance(q, w), distance(q, w.slice(0, q.length)) + .5);
  return d <= max ? .8 - d*.1 : 0;
}
function match(tokens, name) {
  const words = name.split(' '), used = new Set(); let total = 0;
  for (const q of tokens) {
    let best = 0, at = -1;
    words.forEach((w, i) => { const s = used.has(i) || GENERIC.has(w) ? 0 : wordScore(q, w); if (s > best) { best = s; at = i; } });
    if (at < 0) return null;
    used.add(at); total += best;
  }
  return { score: total / tokens.length, words: [...used].map(i => words[i]) };
}
export const buildIndex = rows => rows.map(r => ({ row: r, name: norm(r.name), old: norm(r.old_name), num: compact(r.company_number) }));
export const isGenericOnly = q => { const n = norm(q); return !!n && n.split(' ').every(t => GENERIC.has(t)); };

export function search(index, query) {
  const q = norm(String(query).slice(0, 120)), num = compact(String(query).slice(0, 120));
  if (q.length < 2) return [];
  const tokens = q.split(' ').filter(t => !GENERIC.has(t)), extra = q.split(' ').filter(t => GENERIC.has(t));
  const numeric = num.length >= 4 && /\d/.test(num);
  const out = [];
  for (const c of index) {
    let hit;
    if (numeric && c.num === num) hit = { tier: 0, score: 1 };
    else if (numeric && c.num.includes(num)) hit = { tier: 2, score: c.num.startsWith(num) ? 1 : .9 };
    else if (tokens.length) {
      const m = match(tokens, c.name);
      if (c.name === q) hit = { tier: 1, score: 1, words: m?.words };
      else if ((c.name + ' ').startsWith(q)) hit = { tier: 2, score: 1, words: m?.words };
      else if (m) hit = { tier: 3, ...m };
      else { const o = c.old && match(tokens, c.old); if (o) hit = { tier: 4, ...o, viaOld: true }; }
    }
    if (!hit) continue;
    const words = (hit.viaOld ? c.old : c.name).split(' ');
    hit.score += extra.filter(t => words.includes(t)).length * .01;
    out.push({ words: [], ...hit, row: c.row });
  }
  return out.sort((a, b) => a.tier - b.tier || b.score - a.score || a.row.name.localeCompare(b.row.name) || a.row.company_number.localeCompare(b.row.company_number));
}

export function suggest(index, query, limit = 3) {
  const tokens = norm(String(query).slice(0, 120)).split(' ').filter(t => t.length > 2 && !GENERIC.has(t)).slice(0, 6);
  if (!tokens.length) return [];
  const best = new Map();
  for (const c of index) {
    const words = c.name.split(' ').filter(w => !GENERIC.has(w));
    const s = tokens.reduce((sum, t) => sum + Math.max(0, ...words.map(w => 1 - distance(t, w) / Math.max(t.length, w.length))), 0) / tokens.length;
    if (s >= .5) best.set(c.row.name, s);
  }
  return [...best].sort((a, b) => b[1] - a[1]).slice(0, limit).map(x => x[0]);
}
