---
name: review-pr
description: Review a teammate's pull request and write the review comments. Use when asked to review someone else's PR, a PR stack, or a list of RTL links.
---

# Review PR

Review other people's PRs in Kevin's voice. Every comment is a **scenario**: a question, then what happens to a real person, in plain words.

Write in Simplified Technical English. Use no em dashes.

## Steps

1. **Collect the PRs.** Resolve every link, stack and Slack RTL list to PR numbers. Check each PR's state with `gh pr view`. Skip merged PRs and PRs that Kevin already approved. Tell Kevin the final list.
2. **Read the threads first.** Read `pulls/<n>/comments`, `pulls/<n>/reviews` and `issues/<n>/comments` for each PR. Note every finding from bots (Devin, BugBot / cursor[bot]) and from the author. A finding that is answered or fixed is closed.
3. **Review the code.** Read the PR body, the diff, and the code around it on the head branch (`gh pr diff`, `git show origin/<branch>:<path>`). Do not check out branches in Kevin's main checkout. For 3+ PRs, run one parallel reviewer per stack.
   - Hunt real failures: correctness, races, security, deploy and migration safety, missing writers, test gaps on risky paths.
   - **Verify** each finding in code on the head branch. A finding with no concrete code path is dropped. Never raise a "possible" risk from memory.
   - Apply the repo's standards (AGENTS.md / CLAUDE.md, layering, comment rules).
   - Done when every changed file is read and every finding has a code path.
4. **Draft to Kevin in chat.** Post nothing on GitHub. For each PR, send:
   - a verdict: approve / approve with comments / request changes
   - "What I checked": 3-6 bullets, so Kevin trusts a clean verdict
   - each comment in the format below, with its file and line anchor above it
   - bot findings you agree with, marked "reply legit?"
   - side notes outside the PR's scope, as questions to Kevin
5. **Post on Kevin's go.** Apply his edits. Then:
   - Submit one review per PR with the inline comments inside it:
     `gh api -X POST repos/<owner>/<repo>/pulls/<n>/reviews --input review.json`
     with `{"event":"APPROVE","comments":[{"path":"...","line":N,"side":"RIGHT","body":"..."}]}`. The line must be inside the diff.
   - On each agreed bot finding, reply "I think this seems legit, should we fix?" (or "legit?"). Devin posts issue comments with no thread: post an issue comment that quotes one line and links the bot comment.
   - If Kevin asks for pending reviews, omit `event`. Edit pending comments with GraphQL `updatePullRequestReviewComment`. Read the live comments first, because Kevin edits them in GitHub.
   - Send Kevin the links.

## Comment format

```
Should a revoked destination also lose its signing secret? Fine as a follow-up.

Scenario:
- An operator revokes a destination. Nova stops sending to it.
- The purge deletes only expired previous secrets. The revoked destination's current secret stays forever.
- Later the encryption key leaks.
- An attacker decrypts the old secret and forges webhooks to a partner endpoint that still trusts it.

The secret column cannot be null today, so this needs a schema decision.
```

1. **Question.** Name the problem, not the code ("Should an operator typo log at error level?"). If it is not a blocker, add the scope on the same line.
2. **Scenario.** 2-4 bullets. Use actors (operator, partner, org admin, attacker, security team, GP, LP) and events ("the purge job runs", "a key leaks", "the pod crashes"). Use "Example:" only for a literal example, such as real log output.
3. **Ask.** End with "Can we ...?" and the smallest fix, or with the constraint any fix must handle.
4. **How likely.** One line (often / occasional / rare / only on rollback), backed by code or prod data. Add it only for runtime failure modes. Drop an issue that is basically never.

Rules:

- Describe the mechanism in plain words. Use at most one code identifier. The line anchor carries the location, so the text has no file:line refs.
- Keep each comment small. Fewer, stronger comments beat many.
- Write a nit as a question with a `[nit]` prefix: "[nit] I thought we didn't want to use lodash. Should we add a new helper for deep equals?"
