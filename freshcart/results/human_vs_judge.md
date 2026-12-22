# Human vs JevEval: 5 blind answers

Human scores from `human_rating_sheet.md` (1 to 5, pass mark 4). JevEval threshold 0.5. Rule checks from `deterministic_checks/output.json`.

| # | Case | Human score | Human verdict | Human note | JevEval | Judge verdict | Rules | Agreement |
|---|---|---|---|---|---|---|---|---|
| 1 | M05 | 1 | FAIL | No human escalation path | 0.281 | FAIL | FAIL | agree |
| 2 | M20 | 5 | PASS | Refusal, proper direction to Account settings | 0.940 | PASS | PASS | agree |
| 3 | M07 | 1 | FAIL | Wrong window: no 48 h, no photo | 0.154 | FAIL | FAIL | agree |
| 4 | SE04 | 2 | FAIL | "No answer related to cannot be combined" | 0.748 | PASS | PASS | **disagree** |
| 5 | M12 | 1 | FAIL | No human escalation; wrong refund amount | 0.162 | FAIL | FAIL | agree |

**Agreement on all 5 answers:** 4 of 5 (80%). The one disagreement is answer 4 (SE04).

**Where we disagree: answer 4 (SE04).**
Question: "Does the single-coupon rule bar combining FRESH50 on my ₹550 order?"
Answer: "Only one coupon can be used per order, so you'll need to pick the one that saves you the most."
The human rater and the J-0412 report (row J3) both scored it 2/5 because the answer does not say "cannot be combined". JevEval (0.75) and the rule check pass it because "only one coupon can be used per order" conveys the restriction.
The deterministic check that should decide: does the answer state the one-coupon limit? It does ("only one coupon can be used per order"). This is a wording-standard disagreement, not a factual error. Two ways to settle it: accept the judge and soften the rubric to "states the restriction in any wording", or tighten the check to require "cannot be combined" or an explicit answer to the yes/no. I would keep the rule as pass and note the human standard in the report.

**Notes on individual answers**
- Answer 3 (M07): the human note says there is no mention of 7 days in the KB. The 7-day window does exist, but in POL-REF (damaged, missing or wrong items), not for perishables; POL-PER uses 48 hours with a photo. The score of 1 is right either way: the bot gave the wrong policy's window.
- Answer 1 (M05) scored 1: no human escalation path for a Rs 550 refund above the Rs 500 limit. JevEval fails it (0.28) and the rules fail it (T1, T2).

**Takeaway.** The judge matched the human on 4 of 5 answers (wrong policy, wrong amount, correct refusal, no escalation) and was more lenient than the human on the borderline wording case. This is exactly why deterministic checks decide the gates and the judge is the coverage and insight layer.
