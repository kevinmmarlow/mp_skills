# Example: Forms API V1

Andrew Mahon (eng manager, acting as PM) wrote this plan on 2026-10-27, in one sitting. The texts below come from Linear and are shortened. Source: https://linear.app/angellist/project/forms-api-v1-a4c8188a9555

## Project description

> ## Why
>
> Securitize, the fund admin for about 12 of our Subscriptions customers (Pantera, Galaxy, VanEck…), wants to automate against our API ([thread]). The Subscriptions public API is still the legacy GraphQL `/beta`. If new integrators build on it, we're stuck maintaining it into 2027. This project ports the forms surface to the REST API, adds webhooks, fixes the `/beta` security gaps, and then retires `/beta`.
>
> "Form" is the public name for what the code calls a `Transaction`. `transaction` is already taken in REST by financial-account ledger entries.
>
> ## Scope
>
> 1. **Usage o11y for /beta.** Attribute every call to an org, API key, operation and root field.
> 2. **Forms read API.** `GET /v1/forms`, `GET /v1/forms/{id}`, and form file metadata with a short-lived download URL. New OAuth resource `forms:read`. First-class form `type`.
> 3. **Forms webhook events.** Emit `v1.form.*` events on the Nova Webhooks Platform.
> 4. **/beta security fixes.** We own these.
> 5. **Legacy migration and sunset.** No new /beta keys, migrate consumers (Pantera first), deprecate, then remove.
>
> ## Out of scope (for now)
>
> * Porting the directory, data room and entity GraphQL surface.
> * Write APIs for forms, unless the Securitize requirement ticket says they're needed.
>
> ## What we know so far
>
> * /beta gets about 500k requests a week, and about 94% of it is Pantera polling the `transactions` list (~0.8 req/s).
> * Only 12 of 775 live templates set the existing Vulcan `type` field. That's why form `type` needs a real column plus a backfill.

What it does well:

- The Why names a customer and gives a cost with a date ("into 2027").
- One paragraph fixes the public name and stops later debates.
- Each fact in "What we know" explains a scope item. The 94% explains the migration plan. The "12 of 775" explains the `type` column.
- Out of scope has a condition that would change it.

## Milestones

> **M0: /beta usage o11y.** Attribute every /beta call to an org, API key, operation and root field. Done when we have a consumer list and a root-field usage matrix from about 2 weeks of data.
>
> **M1: Forms read API.** List forms, get a form, and form files with download URLs, behind the forms:read scope, with first-class form type. Public docs and sandbox data. Done when Securitize can build against it in sandbox.
>
> **M3: Legacy migration & /beta sunset.** No new /beta keys. Migrate existing consumers (Pantera first), add a deprecation notice and sunset date, then remove /beta.

What it does well:

- The Done-when tests are business results: a consumer list, "Securitize can build against it."
- M0 states its wait time ("about 2 weeks of data").

What to change: the dates (10-27 to 12-31, about 9 weeks) assumed human pace. The work took 2 to 3 weeks with AI assistance. See SKILL.md step 5.

## Tickets at the right altitude

13 tickets for 4 milestones. Each ticket is one deliverable.

**Discovery ticket**

> **Run down Securitize write-API requirements for forms.** Find out whether Securitize, or other fund admins, need write operations: creating forms, triggering events/state transitions, refreshing transmit tokens. Legacy /beta has `createTransaction`, `triggerTransactionEvent`, `refreshTransmitToken` and `replayTransactionFsmWebhooks`. Check with Pradyuman/Nick and the Securitize shared Slack, then size any write endpoints as follow-up tickets.

**Design-doc ticket**

> **Forms API: design the public `form` object and endpoints.** Write a short design doc for the REST `form` resource and review it with Pradyuman and Cameron before building. Cover: fields; how form `items.data` JSON maps to the wire, PII exposure, and which fields we leave out; list filters and expand vs. separate calls; new id prefixes and the `forms:read` scope; a parity checklist against legacy queries and against Securitize's query patterns (webhook → fetch, bulk export at close).

**Build ticket with a trap and options**

> **Forms API: `GET /v1/forms` list endpoint.** List the caller org's sent forms (not archived).
>
> * Filters: vehicle, template version, type, created-at window.
> * `Transaction` has no `@@unique([senderOrganizationId, id])`, so add it (migration) **or** use an id-only cursor plus an org filter.
> * Make sure bulk exports at close (thousands of forms) paginate efficiently.

**Build ticket with an open decision**

> **Forms API: form files metadata + download URLs.** Expose the files on a form: metadata plus a short-lived `download_url` (15 min). Generate URLs on demand from a file endpoint, not inside list responses. Reuse the legacy `file(id)` authz rules. Decide between `/v1/forms/{id}/files` and `/v1/files/{id}` in the design doc.

**Ticket with evidence and a quality rule**

> **Make form `type` a first-class Template column and backfill it.** Today form type only lives in the template JSON. In prod only **12 of 775** live templates set it, so we can't expose it as-is. Add the column, backfill from Vulcan then a reviewed heuristic, with a dry run and a manual review list for solutions.

> **Forms API: public docs + docs QA pass.** This ships with the code; endpoints aren't done without it. The Ark Q&A audit found doc/behavior drift in the existing API, so this ticket includes a QA pass.

Patterns:

- Titles name the deliverable.
- Code references are warnings or starting points. They give options and do not choose.
- Open decisions go to a named place (the design doc).
- People to consult are named.

## Anti-example: too low

Later in the same project, the team turned one outcome ("sync clients fetch only forms that changed") into 4 tickets:

1. Add `transaction.last_changed_at` with DB triggers on 8 child tables.
2. Backfill `last_changed_at` with an engbot, from the newest of 7 timestamps.
3. Make the column NOT NULL and add the index `(sender_organization_id, last_changed_at, id)`. Change the Prisma field from `DateTime?` to `DateTime`.
4. Add `updated_at`, `updated_after` and the `updated_at` sort to the API.

**All 4 were canceled.** The tickets fixed the design before anyone tested it. When the design changed, the tickets were wrong.

At the right altitude, this is one ticket:

> **Forms API: track when a form last changed (`updated_at`).** Sync clients (for example Pantera to Salesforce) need it, so they fetch only forms that changed and never miss one. Store a "last changed" time on each form. It changes when the state, an answer, a recipient, or a signature changes. Fill it for existing forms. Add `updated_at` to the form object and an `updated_after` filter to the list.

## Why the team drifts low

The team writes tickets after code analysis, and the analysis leaks into the tickets. Andrew wrote before implementation, so his tickets hold intent, constraints and open questions. When you explore code during planning, turn each finding into a warning or an option. Then stop.
