const {test} = require('node:test');
const assert = require('node:assert/strict');
const {audit, evaluate, reduction, trace} = require('./audit.js');
const {reports, cases} = require('./evidence.js');

test('threshold includes 20% even when error counts go up', () => {
  assert.equal(reduction(reports.pine).passes, true);
  assert.equal(reduction(reports.oak).passes, false);
  assert.equal(reduction(reports.bay).pct, 0);
});
test('invalid or undefined rates cannot support a claim', () => {
  for (const before of [[0,10],[1,0],[11,10],[-1,10],[1.5,3],[],null]) {
    assert.equal(reduction({before,after:[0,10]}), null);
    assert.equal(reduction({before:[5,10],after:before}) === null, before?.[0] !== 0);
  }
});
test('reprints alone change the baseline but never add a site', () => {
  const db = {...reports}, links = ['pilot'];
  for (let i=1; i<=40; i++) {
    db[i] = {via: [links.at(-1)]};
    links.push(String(i));
    const result = audit(db, links);
    assert.ok(result.baseline);
    assert.deepEqual(result.sites, ['Elm']);
    assert.ok(!result.proposed);
  }
});
test('replacing a reprint with a second site changes only the site verdict', () => {
  const a = audit(reports,['press','news']), b = audit(reports,['press','pine']);
  assert.deepEqual([a.baseline,b.baseline,a.proposed,b.proposed], [true,true,false,true]);
});
test('bundling separate sources preserves a supported claim', () => {
  assert.deepEqual(audit(reports,['twin']).sites, audit(reports,['pilot','pine']).sites);
});
test('a conflict removes just the contested site', () => {
  const result = audit(reports,['twin','other','dispute']);
  assert.deepEqual(result.sites, ['Pine','Maple']);
  assert.deepEqual(result.conflicts, ['Elm']);
});
test('cycles and missing evidence do not erase valid branches', () => {
  const db = {...reports, wrap: {via:['loop','broken','twin']}};
  assert.deepEqual(trace(db,'wrap').map(x=>x.error || x.site), ['cycle','missing source','Elm','Pine']);
  assert.ok(audit(db,['wrap']).proposed);
});
test('duplicating or reordering links cannot change either verdict', () => {
  for (const {links} of cases) {
    const a = audit(reports,links), b = audit(reports,[...links,...links].reverse());
    for (const key of ['baseline','proposed']) assert.equal(a[key],b[key]);
  }
});
test('known failure disappears when a reviewer supplies the missing site mapping', () => {
  const links = ['pilot','alias'];
  assert.ok(audit(reports, links).proposed);
  assert.ok(!audit({...reports,alias:{...reports.alias,site:'Elm'}}, links).proposed);
});
test('reproduce both error sets against the frozen reference labels', () => {
  assert.equal(new Set(cases.map(c=>c.id)).size, 18);
  const {baseline, proposed} = evaluate(reports,cases);
  assert.deepEqual(baseline,{correct:11,unsupported:5,missed:2,
    errors:['echo','bundle','overlap','same-place','conflict','partial','rename']});
  assert.deepEqual(proposed,{correct:17,unsupported:1,missed:0,errors:['rename']});
});
