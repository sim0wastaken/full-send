---
name: council
description: Run independent cross-model reviews of a change, plan or decision when asked for a council, including a target such as "council 9".
---

# Council

Identify the decision or acceptance criteria, scope and non-goals. For code, anchor the review to the actual base, current head, working diff including relevant untracked files, existing feedback and proof. Include repository paths and known gaps. For design, provide the constraints, evidence and alternatives. Review-only requests leave the work unchanged.

## Select the panel

Honor the operator’s named models and routes, then any global panel and substitution rules. Otherwise use GPT-6.3 Astra for the acceptance criteria, Opus 5.6 for engineering judgment and Gemini 4 Neon for systems review. Prefer separate providers on existing subscriptions. Set high effort where supported, within global caps.

Verify authenticated routes through the host. A listing alone proves neither access nor quota. Never silently substitute a named reviewer or route. For an unnamed panel, two available model families can give a partial Council. With fewer, report the gap and stop. Disclose shared providers and missing reviewers. Do not start a sign-in or incur extra charges.

## Decide from evidence

1. Send each reviewer the same brief independently and in parallel. Require read-only work, no delegation, public actions, edits or repeated verification gates. Ask for the strongest counterexample, realistic impact, location and smallest remedy, including code worth removing. Request a verdict and, for code or a requested target, a score out of ten.
2. Keep the snapshot fixed through the round. Check disagreements against the actual code or sources. A demonstrated blocker outweighs a majority vote. Reject taste-only fixes. In implementation scope fix verified problems, then use at most one focused recheck of affected findings and changed behavior. Stop for scope growth, repeated objections without new evidence or a user stop. Never run rounds just to raise a score.
3. Report the recommendation, material dissent, evidence and outstanding risks. Give each actual model, provider, verdict and score by round. Mark missing scores and unmet targets honestly. Keep results in the conversation unless PR publication was requested.
