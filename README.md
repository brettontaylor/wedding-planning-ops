# wedding-planning-ops

Plan a wedding with an AI coding tool, on your own computer. Paste a venue link and it scores the venue
against what you both want, drafts the inquiry, works out the full cost of the quote and tracks the reply.

**You press Send.** It never sends, books or pays.

Early release, 0.1. Needs [Node.js](https://nodejs.org) 20 or later. No other packages.

## Try it

```bash
node scripts/ops.mjs compare --dir examples/rowan-and-imani
node scripts/ops.mjs quote the-glasshouse --dir examples/rowan-and-imani
node scripts/ops.mjs status --dir examples/rowan-and-imani
```

Rowan, Imani and their venues are invented.

## Use it for your wedding

```bash
node scripts/ops.mjs init --dir ../my-wedding
```

Then open this folder in Claude Code, Codex or a similar tool and say "set up our wedding". To use it from
any folder in Claude Code:

```bash
claude plugin marketplace add <path to this folder>
claude plugin install wedding-ops@wedding-planning-ops
```

| Say | It does |
|---|---|
| "Set up our wedding" | Asks each of you what matters |
| Paste a venue link | Scores it, with sources |
| "Compare our venues" | Ranks them and shows where you disagree |
| "Write to the vineyard" | Drafts the inquiry |
| Paste a quote | Works out the all-in cost and what to ask |
| "What's due?" | Deadlines, replies and budget |

## What makes it different

- You each score alone. It shows where you disagree instead of hiding it in an average.
- Costs include tax, service, tip and minimum spend. Anything the venue didn't say is a question, not a zero.
- An engagement party works the same way as a wedding.

## Privacy

Your files stay in a folder outside this repo. What your AI tool reads goes to the company that runs it.

## Credits

Inspired by [career-ops](https://github.com/career-ops-hq/career-ops). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
MIT license.
