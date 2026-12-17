// Fictional, structured extracts. Each row measures the same rollout window.
// "via" means the report's entire relevant evidence is attributed to these sources.
const reports = {
  pilot: { title: 'Elm pilot log', site: 'Elm', before: [50, 1000], after: [35, 1000] },
  press: { title: 'Vendor announcement', via: ['pilot'] },
  news: { title: 'Trade digest', via: ['press'] },
  pine: { title: 'Pine pilot log', site: 'Pine', before: [20, 500], after: [32, 1000] },
  bay: { title: 'Bay pilot log', site: 'Bay', before: [50, 1000], after: [30, 600] },
  oak: { title: 'Oak pilot log', site: 'Oak', before: [50, 1000], after: [41, 1000] },
  twin: { title: 'Two-site review', via: ['pilot', 'pine'] },
  round: { title: 'Year in review', via: ['news', 'pilot', 'bay'] },
  mixed: { title: 'Operations bulletin', via: ['news', 'pine'] },
  second: { title: 'Elm shift report', site: 'Elm', before: [10, 200], after: [6, 200] },
  dispute: { title: 'Elm audit', site: 'Elm', before: [50, 1000], after: [48, 1000] },
  zero: { title: 'Birch log', site: 'Birch', before: [0, 800], after: [0, 900] },
  other: { title: 'Maple log', site: 'Maple', before: [6, 100], after: [3, 100] },
  loop: { title: 'Podcast notes', via: ['blog'] },
  blog: { title: 'Analyst blog', via: ['loop'] },
  broken: { title: 'Partner brief', via: ['missing'] },
  alias: { title: 'E-01 rollout log', site: 'E-01', before: [50, 1000], after: [35, 1000] }
};

// Reference labels use the fictional reviewer's site register. Neither policy reads them.
const cases = [
  ['one', ['pilot'], false, 'Only Elm is represented.'],
  ['echo', ['pilot','press','news'], false, 'Three articles share the same Elm measurement.'],
  ['split', ['pilot','pine'], true, 'Two sites qualify. Pine is exactly at the threshold.'],
  ['bundle', ['twin'], true, 'One document can cover two sites.'],
  ['overlap', ['round','news'], false, 'The extra site in the review has a flat error rate.'],
  ['two-paths', ['twin','mixed'], true, 'Two routes lead to the same two qualifying sites.'],
  ['raw-count', ['pilot','bay'], false, 'Bay had fewer errors but also fewer picks.'],
  ['near', ['pilot','oak'], false, 'Oak improved by only 18%.'],
  ['same-place', ['pilot','second'], false, 'Two measurements at Elm still represent one site.'],
  ['conflict', ['press','pine','dispute'], false, 'The audit puts Elm below the threshold. Resolve that conflict first.'],
  ['spare', ['pilot','pine','other','dispute'], true, 'Pine and Maple qualify even after excluding Elm.'],
  ['zero', ['pilot','zero'], false, 'A zero starting rate gives no relative reduction.'],
  ['cycle', ['pilot','loop'], false, 'The podcast and blog cite each other without a measurement.'],
  ['lost', ['broken','pine'], false, 'The partner source cannot be inspected.'],
  ['repeat', ['pilot','pilot'], false, 'The same link appears twice.'],
  ['partial', ['broken','twin','loop'], true, 'The two-site review is sufficient on its own.'],
  ['rename', ['pilot','alias'], false, 'The reviewer knows E-01 is the old code for Elm. The extract omits that mapping.'],
  ['equal', ['pilot','other'], true, 'Both sites qualify even though sample sizes differ.']
].map(([id, links, expected, why]) => ({id, links, expected, why}));

if (typeof module !== 'undefined') module.exports = {reports, cases};
