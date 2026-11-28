# Adding newly solved problems

The site reads every entry from `site/problems.json`. Each entry looks like this:

```json
{"year": 2026, "title": "Erdős problem #728", "field": "Number theory", "who": "ai",
 "posed": null, "posedLabel": "an Erdős question",
 "what": "One or two plain-English sentences a curious non-mathematician can follow.",
 "by": "Who solved it", "link": "https://… (paper, arXiv page or reliable article)",
 "status": "optional: Preprint / Under review / Claimed, not yet verified"}
```

- `who`: `human`, `computer` (computer-assisted proof or search) or `ai` (an AI system produced the key step).
- `posed`: the year the problem was posed (negative for BC), or `null` with a `posedLabel` instead.
- Leave `status` out once the result is accepted by mathematicians.

## Rules for what gets in

1. It must be a known open problem, conjecture or named question, not a small new lemma.
2. Use a reliable source: the paper itself, erdosproblems.com, Terence Tao's
   [AI contributions wiki](https://github.com/teorth/erdosproblems/wiki/AI-contributions-to-Erd%C5%91s-problems),
   Quanta Magazine, or a university or journal announcement. A company press release alone is not enough
   unless outside mathematicians have commented.
3. If experts have not checked it yet, add it with `"status": "Claimed, not yet verified"`.
4. Many AI "solutions" turn out to be already in old papers or wrong. Leave those out.
5. Update an existing entry's `status` when it gets verified or refuted.

Run `node scripts/validate.js` before committing. GitHub runs the same check on every pull request,
and every merge to `main` deploys the site to https://solved-math.pages.dev.
