# wedding-planning-ops

**A free, open-source wedding planner, creative director and vendor negotiator that lives in your AI coding tool.**

Paste a venue link and get a score against what you *both* want. Paste a quote and see what it really costs.
Describe a feeling and get invitation concepts. Keep the guest list, the budget and every vendor in one place that you own.

- **Free.** MIT license. No paid tier, no ads, no vendor commissions. You only need an AI tool, which may have its own cost.
- **Yours.** Your wedding lives in a folder on your computer, not in our database. There is no database.
- **You press Send.** It drafts and recommends. It never sends, books, signs or pays.

> **Early days.** The feature map below is the whole ambition. Each line says honestly whether it works yet.

## Feature map

✅ works now  ·  🌱 early: guided by instructions, no tooling yet  ·  🔜 next  ·  🗺️ planned

### 🎨 Creative director
| | |
|---|---|
| 🌱 Design directions | Several truly different looks from a feeling, a place or a photo |
| 🌱 Mood board and creative brief | One page to share with your partner, stationer or florist |
| 🌱 Invitation suite | Save-the-dates, invites, RSVP cards, details cards |
| 🌱 Refining from feedback | "Too busy", "more edge", "blend these two" |
| 🗺️ On-the-day pieces | Menus, place cards, signs, table numbers, programs, thank-you cards |
| 🗺️ Print-ready files | Print size, bleed, color and paper advice |
| 🗺️ Decor and flowers | Palette, table looks, floral brief, attire coordination |

### 📍 Venues and location
| | |
|---|---|
| ✅ Venue scoring | 1 to 5 against each partner's own priorities, with a source for every claim |
| ✅ Two-person decisions | You score separately, then see exactly where you disagree |
| ✅ Dealbreakers | Anything that fails one ranks last, however pretty |
| 🔜 Venue research | Find candidates from a brief, not only links you paste |
| 🔜 Destination planning | Guest flights, visas, seasons, weather and local marriage rules |
| 🗺️ Site visits | Question list, photo notes and a side-by-side afterwards |

### 🤝 Vendors, bids and contracts
| | |
|---|---|
| ✅ Vendor tracker | From found to booked, with who owes whom a reply |
| ✅ Inquiries and follow-ups | Short, in your voice, asking only what the website doesn't say |
| ✅ True cost of a quote | Tax, service, tip and minimum spend. What they didn't say becomes a question, not a zero |
| 🔜 Bidding | Send one brief to several vendors, then compare the bids like for like |
| 🔜 Vendor selection | Caterer, photographer, music, florist, planner, officiant, hair and makeup, transport |
| 🔜 Negotiation help | What is usually flexible, and a polite way to ask |
| 🗺️ Contract review | Deposits, cancellation, overtime, exclusivity and automatic increases, in plain words. Not legal advice |

### 👥 Guests
| | |
|---|---|
| 🌱 Guest list | Households, partners, children, who knows whom, who invites whom |
| 🌱 Several events, one list | Engagement party, shower, rehearsal dinner, wedding, brunch |
| 🔜 Headcounts | Likely, most and least, with children counted separately |
| 🔜 Addresses and contact details | Collected by private form |
| 🔜 RSVPs and reminders | Per person and per event, with meals and allergies |
| 🗺️ Seating chart | Tables, families, access needs and the people to keep apart |
| 🗺️ Travel and rooms | Hotel blocks, shuttles, arrivals and visa letters |
| 🗺️ Guest messages | Drafted updates by email or text, sent by you |

### 💰 Budget and payments
| | |
|---|---|
| ✅ Budget position | Planned, committed and paid, in any currency |
| ✅ Compare at different guest counts | See what 20 more people really costs |
| 🔜 Payment schedule | Deposits, balances and due dates |
| 🗺️ Who pays for what | Contributions from family, tracked tactfully |
| 🗺️ Tips and final payments | Amounts, envelopes and who hands them over |

### 🗓️ Planning and schedule
| | |
|---|---|
| ✅ What's due | Deadlines, late items and vendors who have gone quiet |
| 🔜 Checklist and timeline | Counted back from your date, whether that is 18 months or 6 weeks |
| 🔜 Calendar export | Payments, visits and deadlines |
| 🗺️ Day-of schedule | Minute by minute, with one page per vendor |
| 🗺️ "Running late" mode | Move one thing and see what shifts |
| 🗺️ Rain plan | Decided early, not that morning |
| 🗺️ Jobs for the wedding party | Who does what, and when they need to know |

### 💻 Wedding website
| | |
|---|---|
| 🔜 Starter site | Your design, your domain, hosted by you |
| 🔜 RSVP and guest questions | Private link per household |
| 🗺️ Schedule, travel, hotels and FAQ | Kept in step with your plan |
| 🗺️ Photo sharing | Guests upload, you keep the originals |
| 🗺️ Several languages | For families on more than one continent |

### 🎁 Registry and thank-yous
| | |
|---|---|
| 🗺️ Gift registry page | Links to any shop, honeymoon fund or charity. It never handles money |
| 🗺️ Gift log | Who gave what, matched to the guest list |
| 🗺️ Thank-you notes | Drafted from the log, finished by hand |

### 💍 Everything around the day
| | |
|---|---|
| ✅ Engagement party and smaller events | Same workflow as the wedding |
| 🔜 Food and drink quantities | Bottles, glasses and portions for your crowd |
| 🗺️ Ceremony | Order of service, readings, and help with vows and toasts |
| 🗺️ Music | Must-play, do-not-play and the first dance |
| 🗺️ Paperwork | Marriage license, name change and local rules, from official sources |
| 🗺️ Honeymoon | Planned with the same scoring |
| 🗺️ For professional planners | Several weddings, one toolkit |

Something missing? [Open an issue](https://github.com/brettontaylor/wedding-planning-ops/issues) or build it. Most features are one Markdown file.

## Start

You need [Node.js](https://nodejs.org) 20 or later and an AI coding tool. Nothing else to install.

**In Claude Code**

```bash
claude plugin marketplace add brettontaylor/wedding-planning-ops
claude plugin install wedding-ops@wedding-planning-ops
```

Then say "set up our wedding". It asks where to keep your private folder.

**In Codex or another tool**

```bash
git clone https://github.com/brettontaylor/wedding-planning-ops
cd wedding-planning-ops
node scripts/ops.mjs init --dir ../my-wedding
```

Open the folder in your tool and say "set up our wedding".

| Say | Get |
|---|---|
| "Set up our wedding" | A short interview with each of you |
| Paste a venue link | A score with sources, and what's still unknown |
| "Which venue should we pick?" | A ranking, and where you two disagree |
| "Write to the vineyard" | An inquiry to review and send |
| Paste a quote | The full cost, and what to ask |
| "Show me some invitation ideas" | Several different design directions |
| "Help with the guest list" | Households, children and counts per event |
| "What's due?" | Deadlines, replies and budget |

### See it with an invented couple

```bash
node scripts/ops.mjs compare --dir examples/rowan-and-imani
node scripts/ops.mjs quote the-glasshouse --dir examples/rowan-and-imani
```

```
| Option           | Rowan | Imani | Together | Dealbreakers        |
| The Glasshouse   | 4.1   | 4.0   | 4.1      | none                |
| Old Orchard Barn | 4.0   | 3.1   | 3.5      | none                |
| Harbor Loft      | -     | -     | -        | No step-free access |

Where you disagree by 2 or more:
- Old Orchard Barn, guest_travel: Rowan 4, Imani 1
```

## It learns

A real wedding is being planned with this. What that teaches goes into [LESSONS.md](LESSONS.md), with every personal
detail left out. Planning yours? [Add a lesson](CONTRIBUTING.md).

## Privacy

- Your files stay in a folder outside this repo, and the scripts refuse to put them inside it.
- Whatever your AI tool reads goes to the company that runs that tool. Think about that before opening a guest list.
- `npm run privacy` checks this repo for your names, guests and venues before you share anything.

## License

[MIT](LICENSE). Use it, change it, share it, even sell it. Keep the license text. It comes with no warranty.
