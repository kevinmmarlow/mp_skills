---
name: handoff
description: Compact the current conversation into a handoff document for another agent to pick up.
argument-hint: "What will the next session be used for?"
disable-model-invocation: true
---

Write a handoff document summarising the current conversation so a fresh agent can continue the work. Save it to `~/.agents/<repo_name>/handoffs/YYYY-MM-DD-<short-topic-slug>.md`, create the directory if it doesn't exist (`mkdir -p ~/.agents/<repo_name>/handoffs`) and use today's date. The `<repo_name>` should match your current repo (i.e. if within `nova`, the handoffs path is `~/.agents/nova/handoffs/`). This location is durable across sessions. Read the file before writing to it.

Start the document with the date and time you wrote it, and tell the next agent that every claim was true then but may have moved on: check any state (branches, PRs, issues) before acting on it.

Include a "suggested skills" section in the document, naming which skills the next agent should call the Skill tool for.

Do not duplicate content already captured in other artifacts (specs, plans, ADRs, issues, commits, diffs). Reference them by path or URL instead.

Redact any sensitive information, such as API keys, passwords, or personally identifiable information.

If the user passed arguments, treat them as a description of what the next session will focus on and tailor the doc accordingly.
