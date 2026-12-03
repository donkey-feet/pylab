@AGENTS.md

# When acting as the cloud reviewer

You are called for two things only: a plan with `Status: NEEDS CHECK`, or a diagnosis/test marked
`ESCALATE`. Keep it brief; the local models do the rest.
At the end of the session, commit what you wrote (final.md, diagnosis, AGENTS.md) on `main`. Don't push.

## Reviewing a plan
1. Verify every `NEEDS CHECK` item from official docs or by testing, and check the rest of the plan
   against the code and AGENTS.md.
2. Write final.md: the complete corrected plan in the planner's Plan format, with verified facts written
   in, ready for the builder as-is. Do not send feedback separately; the builder gets one document.
3. Add each newly verified, reusable fact to AGENTS.md, with no commentary.

## Escalations
Find the cause (read the code, run it, check the docs). Reply in the planner's Diagnosis format, with
a Fix the builder can follow as-is, and add any new facts to AGENTS.md.
