# Three articles. How many warehouses?

A procurement lead asks a research assistant whether a picking tool worked beyond its first pilot. The assistant finds a warehouse log, a vendor announcement and a trade article. All three report a 30% drop in errors. The buyer is about to fund a rollout based on **one warehouse counted three times**.

Evidence Echo tests whether the assistant has enough evidence for one sentence.

> Picking error rates fell by at least 20% at two or more warehouses.

[Download the demo](https://github.com/iltutishrak/agent-evidence-echo/archive/refs/heads/main.zip), unzip it and open **index.html**. Select **Add Pine’s pilot** and watch which verdict changes. Everything runs locally. The sources are fictional and the decisions are scripted. No model or API key is involved.

## Run the evaluation

With Node.js 18 or later, run this from the project folder. No packages to install.

```sh
node audit.js
```

Expected output

```text
baseline: 11/18 correct | 5 unsupported | 2 missed
  errors: echo, bundle, overlap, same-place, conflict, partial, rename
proposed: 17/18 correct | 1 unsupported | 0 missed
  errors: rename

echo | Three articles share the same Elm measurement.
pilot  Elm 30.0% reduction
press -> pilot  Elm 30.0% reduction
news -> press -> pilot  Elm 30.0% reduction
Supporting links: 3 | Qualifying sites: 1
Links: CITE | Sites: HOLD | Reference: HOLD
```

## What changes the answer?

At Elm, errors fell from 50 in 1,000 picks to 35 in 1,000. The rate dropped from 5% to 3.5%, a **30% relative reduction**. The announcement cites Elm. The trade article cites the announcement. Each link checks out, but the assistant should only say what happened at Elm.

Now add Pine. Errors went **up** from 20 to 32. Volume doubled from 500 to 1,000 picks. The error rate fell from 4% to 3.2%, exactly a 20% reduction. Now the sentence has support.

![The three citation paths all end at the Elm pilot. Counting links accepts the claim while counting sites holds it.](preview.png)

The reverse mistake matters too. Run `node audit.js bundle`. One report includes both warehouses. A two-link minimum rejects a claim the evidence supports.

## What I measured

Each of 18 hand-labeled cases gives both rules the same packet of cited documents. **CITE** means the assistant may include the sentence. **HOLD** means leave it out. An unsupported claim is a CITE when the reference says HOLD. A miss is the opposite.

| Rule | Correct | Unsupported claims | Missed supported claims |
| --- | ---: | ---: | ---: |
| Count distinct links with at least one qualifying measurement | 11/18 | 5/12 | 2/6 |
| Count distinct qualifying sites and exclude disputed sites | 17/18 | 1/12 | 0/6 |

Both rules follow citations and calculate rates. The second groups measurements by site. If evidence for one site falls on both sides of the threshold, it sets that site aside. In `node audit.js conflict`, an audit puts Elm at 4% improvement while its pilot reports 30%. Pine alone is insufficient.

The test I care about most changes one input at a time. Add 40 successive reprints and the site count must stay at one. Replace a reprint with a qualifying second site and the decision must change. Both checks run in [test.js](test.js).

## The case that still fails

Run `node audit.js rename` or click **Try the hidden alias** in the demo. The fictional reviewer knows that E-01 was Elm’s old code. Both rules see two names and approve the claim. Click **Map E-01 to Elm** to supply the missing fact. The site rule then holds the claim.

I would use this as a review aid. Before allowing automatic publication, I would test whether an assistant can recover the correct sources and stable facility IDs from unseen documents. I would also measure how often it merges genuinely different sites. A matching error rate alone cannot establish identity.

These are deliberately constructed cases with known citation paths. The result measures a decision rule on structured evidence. It says nothing about a live model’s accuracy, whether the tool caused the decline, or whether two warehouses represent a wider population.

## Inspect or extend

- [evidence.js](evidence.js) contains the documents, case labels and reviewer reasons. A measurement gives errors and picks before and after the rollout. A summary lists source IDs in `via`.
- [audit.js](audit.js) follows each path, ignores broken or circular branches and compares rates with integer arithmetic. Each policy receives only the documents and selected links. Reference judgments enter during scoring.
- [index.html](index.html) runs the same rules in the browser. The demo uses a fixed set of small, trusted examples.
- Run `node --test test.js` for ten checks. For an additional experiment, import `audit` and `reports` and pass a different mix of links.

```sh
node -e "const {audit}=require('./audit'); const {reports}=require('./evidence'); console.log(audit(reports,['news','pine']).sites)"
# [ 'Elm', 'Pine' ]
```

The research review exercise in Marily Nika’s [AI Product Academy Toolkit](https://github.com/marilynika/ai-product-academy-toolkit) prompted the question. Her [GitHub guide](https://marily.substack.com/p/github-for-product-managers-full) inspired keeping the evidence, decision rules and checks together.
