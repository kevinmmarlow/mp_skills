---
name: plan-project
description: Plan a new project at manager altitude as a Linear project, milestones and tickets. Use only when the user asks to plan, scope or set up a project in Linear. Do not use for plans outside Linear.
---

# Plan Project

Write a project plan at **manager altitude**: intent, scope, constraints and open questions. Engineers choose the procedure later, when they know more.

The model is Andrew Mahon's plan for Forms API V1. Read [EXAMPLE.md](EXAMPLE.md) before you draft. It shows the target altitude and one anti-example from the same project.

## Altitude

The plan states **what** and **why**. The PR states **how**.

Put in the plan:

- The outcome and the user who gets it.
- Each number that changes a decision. Leave out the other numbers.
- Constraints and traps, written as warnings with options: "X has no unique index, so add one **or** filter by org."
- Open decisions, with the place to decide them: "Decide A vs. B in the design doc."
- The people to consult, by name.
- Quality rules: "Endpoints are not done without docs."

Keep out of the plan:

- Step-by-step procedures, migration order and deploy order.
- Function signatures, SQL, exact column types and test case lists.
- One ticket per layer (column, backfill, constraint, API).

A code reference is a **pointer**: a place to start reading, or a warning. It is never an instruction. When you explore the codebase, use what you find to write warnings and options. Do not copy the analysis into the ticket.

## Process

### 1. Collect the Why

Get these facts before you write:

- The customer or user, by name.
- The business cost of doing nothing, with a date or a number.
- The source thread (Slack, Linear, call notes).
- The facts that drive scope: usage, counts, percentages.

If a fact is missing, ask the user. Use the grilling skill if more than two are missing.

**Done when** you can write the Why in 3 to 5 sentences with a named customer and at least one number.

### 2. Draft the project description

Use these sections, in this order:

1. **Why.** The customer, the ask, and the cost of doing nothing. End with one sentence that states the plan.
2. **Names** (if needed). Fix public names that differ from code names, and give the reason.
3. **Scope.** A numbered list of outcomes, one bold label and one sentence each. The list order is the work order.
4. **Out of scope (for now).** Each item has the condition that would bring it into scope.
5. **What we know so far.** Only the facts that explain a scope item.

Add a one-line project summary for the Linear summary field.

**Done when** the description is under 400 words and each scope item maps to one milestone.

### 3. Draft the milestones

Write one milestone per scope item. Each milestone has:

- A name: `M<n>: <outcome>`.
- 1 to 2 sentences that say what ships.
- A **Done when** test that a person outside engineering can check. Use a customer or business result, for example "Done when Securitize can build against it in sandbox." Do not use "PRs merged."
- A target date from step 5.

**Done when** each milestone has a checkable Done-when test and a date.

### 4. Draft the tickets

Write one ticket per **deliverable**. Expect 10 to 15 tickets for a project of 4 milestones. Do not make sub-tasks. Engineers split tickets when they start the work.

For each ticket:

- **Title:** name the deliverable, not the activity. "Stop issuing new legacy API keys", not "Investigate API key gating".
- **Body:** 50 to 250 words. Give the outcome first, then constraints, traps, open decisions and the people to consult.
- **Milestone:** one milestone.

Add a discovery ticket for each unknown that can change scope, for example "Find out if Securitize needs write APIs." Add a design-doc ticket before the build tickets when the public shape is not fixed.

**Done when** each scope item has its tickets, and no ticket prescribes a procedure. Check each ticket against the Altitude rules.

### 5. Set the timeline

Estimate for **AI-assisted** development. Forms API V1 had a human-pace plan of about 9 weeks. With AI assistance, the work took 2 to 3 weeks.

Split each milestone into two kinds of time:

- **Build time** is code, tests and docs. Divide the human-pace estimate by 3. This factor is conservative and comes from one project. Estimate it in working days, not weeks.
- **Wait time** is calendar time that AI does not compress. Examples: data soak ("2 weeks of usage data"), reviews by other people, customer feedback, consumer migrations, deprecation notice periods, and deploy order (backend in prod before the UI).

Then set the dates:

1. Start wait-bound milestones first. Run them in parallel with build work.
2. Set each target date to build time plus wait time. Do not compress wait time.
3. Put the wait time in the milestone description, so a slip has a visible reason.

**Done when** each milestone date has its build days and its wait time stated.

### 6. Review with the user

Write the full draft to `~/.agents/<repo_name>/scratch/<project-slug>/PLAN.md`. Show the user:

- The project description.
- The milestones with dates.
- The ticket list: title, milestone, one-line outcome.

Ask:

- Is the Why correct and complete?
- Is any scope item missing, or does any belong in Out of scope?
- Do the dates match the real wait times?

Change the draft until the user approves it.

### 7. Publish to Linear

Publish only after the user approves. Then:

1. Create the project with the summary, description, lead, teams, start date and target date.
2. Create the milestones.
3. Create the tickets in milestone order, and link each one to its milestone.
4. Add the source threads and dashboards as project resources.

**Done when** each ticket in PLAN.md exists in Linear and has a milestone. Give the user the project URL.
