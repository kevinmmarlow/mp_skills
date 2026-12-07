---
name: pr-body
description: Write a pull request or merge request description. Use when creating a PR, editing a PR body, or rewriting a PR description before review.
---

# PR Body

Write the PR body with this template. Write in Simplified Technical English. Keep prose short and skip preambles.

```markdown
## Summary
- <one bullet per change>

<optional: the smallest visual that shows the change>

## How it works
<optional: the user story or flow. Use "How it was breaking" for a bug fix.>

## Prerequisites
<if applicable: PRs or external changes this PR needs. Use "Required for" for PRs that need this one.>

## Merge danger
**Door:** <one-way or two-way>. <one sentence why>
**Blast radius:** <one word>. <optional: who or what breaks if this is wrong>

## Test plan
- [X] <done check, with its evidence>
- [ ] <check still to do>
```

## Sections

### Summary (required)

Write one bullet per change. Say what changes, not how the code does it.

Add one visual only when it makes the change clearer than the bullets. Pick the smallest view:

| The change is about | Use |
|---|---|
| Logic or an algorithm | Pseudocode |
| Runtime control flow | A call tree |
| UI structure | A component tree, with the state and module boundaries that matter |
| File layout or a broad refactor | A shallow file tree with one comment per entry |
| Interaction between services or components | A Mermaid sequence diagram |
| A change to a shape that already exists | A `diff` block of that shape (call tree, file tree, component tree) |

Example of a `diff` on a call tree:

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
```

Keep only the calls, files and states that the reviewer needs. Use the project's domain words from `GLOSSARY.md` if it exists.

### How it works / How it was breaking (optional)

Use this section when the Summary does not explain the behavior. For a feature, give the user story. For a bug fix, give the cause and the symptom.

### Prerequisites / Required for (if applicable)

Link the PRs, deploys or external changes that must ship first. Link the PRs that wait on this one.

### Merge danger (required)

- **Door.** A two-way door is cheap to roll back: a revert fixes it. A one-way door is hard to undo. Examples: data migrations, destructive deletes, public API contracts, sent emails or webhooks, and deprecations.
- **Blast radius.** Name the scope in one word (for example: none, internal, admin, sender UI, public API, all orgs). Then name what breaks if the change is wrong. Consider consumers, layout shift, mobile, jobs and data.

For a small two-way change, write two short lines: "**Door:** two-way. **Blast radius:** none."

### Test plan (required)

Write each check as a checkbox. Check only the items you ran and saw pass.

Give evidence for each checked item:

- Best: a before and after screenshot, when the change is visual.
- Good: the test name that failed before and passes now, or the command and its output.

Leave manual and post-deploy checks unchecked.

## Credits

The visual menu in Summary and the Merge danger section come from the upstream `pr` skill. That skill credits Dex Horthy's `show-me` skill (Humanlayer).
