# quote

Turn a reply or PDF into an all-in cost.

1. Copy `templates/quote.json` to `quotes/<id>.json`. Enter only figures the vendor gave, with source and date.
2. Rates are fractions: 20% is `0.2`. Use `0` only when the vendor said it is included or not charged. Use `null` when they did not say.
3. Mark your own guesses `"estimate": true`. Set `"counts_to_minimum": false` for items outside a minimum spend.
4. If the quote covers a guest limit, set `max_guests`.
5. For another currency add `fx` with `to`, `rate`, `date` and `source`.
6. Run `node scripts/ops.mjs quote <id>`, then again with `--guests` at the low, expected and highest counts.
7. Report the total, cost per guest, what could raise it, and the questions to ask. Flag deposit, cancellation, exclusivity and automatic-increase terms. This is not legal advice.
8. Run `set <id> --status quoted --waiting-on us`.
