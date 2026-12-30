# inquire

Draft an inquiry or follow-up. Never send it.

1. Check `data/vendors.csv` and `drafts/` for earlier contact.
2. Write in the couple's `voice`, under 150 words. Include event, dates with some flexibility, and guest range. Leave out the budget unless they say to share it, and never invent an undecided detail.
3. Ask only what the website does not answer. Pick from:
   - availability, and how long a date can be held
   - most guests seated and standing, and whether children can come
   - what the price includes, and minimum spend
   - tax, service charge and tip
   - outside caterer or own wine, and corkage
   - start, finish and set-up times, and music limits
   - the plan for bad weather
   - deposit, payment dates and cancellation
4. Save to `drafts/<id>-<date>.md` and show it in full. They send it themselves.
5. Only after they say it was sent, run `set <id> --status contacted --last-contact <date> --waiting-on them`.
6. For a follow-up, wait about 5 days, keep it to three sentences, and restate the one question that matters most.
