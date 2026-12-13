---
name: xcode-cloud
description: Check Xcode Cloud build status, failures, and test results via the App Store Connect API. Use when user asks about Xcode Cloud builds, CI status for an iOS/macOS app, "did my build pass", or why an Xcode Cloud build failed.
---

# Xcode Cloud status

Script: `bun ~/.claude/skills/xcode-cloud/xcc.ts <cmd>`. Needs env `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_PATH` (set in shell profile). Read-only.

| Cmd | Output |
|-----|--------|
| `products` | Xcode Cloud products (id, name, type) |
| `runs [product] [--limit N]` | Recent runs, newest first: `#num status workflow branch created duration issues runId`. Product = name substring or id; omit for all |
| `run <runId>` | Actions, each action's errors/warnings (file:line), failed tests |
| `workflows <product>` | Workflows + enabled state |

Flow: `runs <app>` → pick failing run's id (last column) → `run <id>` for cause.

Status values: `SUCCEEDED`, `FAILED`, `ERRORED`, `CANCELED`, `SKIPPED`; in progress shows `PENDING`/`RUNNING`.

403 = key role lacks access. 401 = bad key id/issuer/.p8.
