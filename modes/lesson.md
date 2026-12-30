# lesson

Turn something learned into help for the next couple. Do this at the end of a session, or when the user says "remember that".

1. Look for corrections, surprises and anything done twice. Most sessions give none or one. Do not invent one.
2. Write it as a general rule in one or two sentences. Start from the rule, not the story: no names, places, vendors, dates, prices, counts or quotes from the real wedding, and nothing a friend could recognize.
3. If it changes how a task is done, fix that file in `modes/` too. If a script was wrong, fix it and add a test with invented data.
4. Put it in `LESSONS.md` under the right heading. Merge it with a similar lesson if there is one. Keep the file under 60 lines.
5. Run `npm test`, then `npm run privacy`. Stop if either fails.
6. Show the exact text. Maintainers commit and push as they have agreed. Everyone else opens a pull request, if the user wants to.
