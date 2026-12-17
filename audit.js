// Both policies see the same structured measurements and citation paths.
function reduction(row) {
  const valid = pair => Array.isArray(pair) && pair.length === 2 &&
    pair.every(Number.isSafeInteger) && pair[0] >= 0 && pair[1] > 0 && pair[0] <= pair[1];
  if (!valid(row.before) || !valid(row.after) || !row.before[0]) return null;
  const [bad0, picks0] = row.before, [bad1, picks1] = row.after;
  // Compare integer products so a reduction of exactly one fifth passes.
  const now = BigInt(bad1) * BigInt(picks0), then = BigInt(bad0) * BigInt(picks1);
  return {passes: 5n * now <= 4n * then, pct: 100 * (1 - Number(now) / Number(then))};
}

function trace(db, key, parents = []) {
  const path = [...parents, key];
  const row = Object.hasOwn(db, key) ? db[key] : null;
  if (!row || parents.includes(key)) return [{path, error: row ? 'cycle' : 'missing source'}];
  if (Array.isArray(row.via)) {
    return row.via.length ? row.via.flatMap(k => trace(db, k, path)) : [{path, error: 'no source'}];
  }
  const result = reduction(row);
  if (!result || typeof row.site !== 'string' || !row.site.trim()) return [{path, error: 'unusable measurement'}];
  return [{path, site: row.site.trim(), ...result}];
}

function audit(db, links) {
  const pages = [...new Set(links)].map(key => ({key, paths: trace(db, key)}));
  // The baseline already deduplicates links, checks the math and ignores broken paths.
  const articles = pages.filter(p => p.paths.some(x => x.passes)).map(p => p.key);
  const good = new Set(), weak = new Set();
  for (const {paths} of pages) {
    for (const x of paths) if (x.site) (x.passes ? good : weak).add(x.site);
  }
  const sites = [...good].filter(s => !weak.has(s));
  const conflicts = [...good].filter(s => weak.has(s));
  return {pages, articles, sites, conflicts, baseline: articles.length >= 2, proposed: sites.length >= 2};
}

function evaluate(db, rows) {
  const results = rows.map(r => ({...r, ...audit(db, r.links)}));
  function score(policy) {
    const wrong = results.filter(r => r[policy] !== r.expected);
    return {correct: rows.length - wrong.length, unsupported: wrong.filter(r => !r.expected).length,
      missed: wrong.filter(r => r.expected).length, errors: wrong.map(r => r.id)};
  }
  return {results, baseline: score('baseline'), proposed: score('proposed')};
}

function explain(x) {
  return x.path.join(' -> ') + '  ' + (x.error || x.site + ' ' + x.pct.toFixed(1) + '% reduction');
}

if (typeof module !== 'undefined') module.exports = {audit, evaluate, reduction, trace};
if (typeof require !== 'undefined' && require.main === module) {
  const {reports, cases} = require('./evidence.js');
  const summary = evaluate(reports, cases);
  const id = process.argv[2] || 'echo';
  const example = summary.results.find(r => r.id === id);
  if (!example) {
    console.error('Choose a case:', cases.map(c => c.id).join(', '));
    process.exit(1);
  }
  for (const policy of ['baseline', 'proposed']) {
    const s = summary[policy];
    console.log(policy + ': ' + s.correct + '/' + cases.length + ' correct | ' + s.unsupported +
      ' unsupported | ' + s.missed + ' missed');
    console.log('  errors: ' + s.errors.join(', '));
  }
  console.log('\n' + id + ' | ' + example.why);
  for (const p of example.pages) for (const x of p.paths) console.log(explain(x));
  console.log('Supporting links: ' + example.articles.length + ' | Qualifying sites: ' + example.sites.length);
  if (example.conflicts.length) console.log('Disputed: ' + example.conflicts.join(', '));
  const label = b => b ? 'CITE' : 'HOLD';
  console.log('Links: ' + label(example.baseline) + ' | Sites: ' + label(example.proposed) +
    ' | Reference: ' + label(example.expected));
}
