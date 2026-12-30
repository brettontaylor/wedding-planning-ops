# What belongs to whom

| Yours, never changed by an update | The project's, may change |
|---|---|
| Your wedding folder: `couple.json`, `data/`, `scores/`, `quotes/`, `drafts/`, `reports/`, `design/`, `private-terms.txt` | Everything in this repo |

- Your folder must sit outside this repo. The scripts refuse any other place, except the invented examples.
- Its location is saved in `.wedding-ops.json` in your home folder. `--dir` or `WEDDING_OPS_DIR` overrides it.
- `init` never overwrites a file that exists.
- You can add your own columns to the CSV files. The scripts keep them.

**Vendor statuses:** found, shortlisted, contacted, quoted, visited, booked, declined.
