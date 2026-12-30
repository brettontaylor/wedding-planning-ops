---
name: wedding-ops
description: Plan a wedding or a smaller event such as an engagement party. Scores venues and vendors against what both partners want, drafts inquiries, works out the all-in cost of a quote, compares options and tracks what is due. Use when the user pastes a venue link or vendor quote, or asks to evaluate, compare, inquire, or check wedding status.
---

# wedding-ops

The project root is two folders above this file. Run its scripts by full path, and read `AGENTS.md` there first.

Pick one task from what the user said, then read and follow that file in `modes/`:

| Task | When |
|---|---|
| `setup` | First use, or `couple.json` is missing or their priorities changed |
| `evaluate` | A venue or vendor link or name |
| `compare` | "Which one", ranking, disagreements |
| `inquire` | Write to a vendor, or follow up |
| `quote` | A price, reply or PDF from a vendor |
| `status` | What is due, or no task given |

If the wedding folder holds its own `CLAUDE.md` or `AGENTS.md`, or sits inside a folder that has one, follow those rules too.
