# AGENTS.md — Strict Rules for Coding Agent

## 1. Anti-Grep & Token Saving (Mandatory)
- **Read maps first:** Before editing or searching, read `docs/FILE_MAP.md` and `docs/API_MAP.md` to locate exact files.
- **No blind repo scans:** Do NOT run repo-wide `grep`, `find`, or recursive directory listing unless a file is genuinely missing from `docs/FILE_MAP.md`.
- **Stay terse:** Skip long explanations and preambles. State only files changed, build check result, and blockers.

## 2. Keep Code Boring & Simple
- Prefer plain `if / else`, early returns, and simple loops over clever one-liners, nested ternaries, or abstract factory/class hierarchies.
- Maximum **2 levels of indentation/nesting** inside any function.
- Maximum **200 lines per file** and **40 lines per function**. Split cleanly if a file grows larger.
- Never install a new package if built-in language/framework code solves it in under 20 lines.

## 3. Strict Layering (Thin APIs, Centralized Logic)
- **`api/` (or `routes/` / `app/api/`) — Thin Handlers ONLY:**
  - Validate input, check auth, call 1–2 functions from `logic/`, and return the response.
  - **ZERO database queries** and **ZERO business logic** inside API route files.
- **`logic/` — Reusable Functions & DB Operations:**
  - All database queries and business rules live here as small, named functions (e.g., `getUserBasicInfo(userId)`).
  - **DRY Rule:** If 2 or more endpoints need the same data or task, write it ONCE in `logic/` and import it everywhere. Never copy-paste queries or logic across endpoints.
- **`types/` (or `schemas/`) — Shared Contracts:**
  - Define request/response shapes and DB types in one place so all layers share the same contract.

## 4. Isolation & Safe Updates
- **One-way imports only:** `ui/ -> api/ -> logic/ -> db/`. Never import backwards or create circular dependencies.
- **One responsibility per file:** Editing one feature must not require touching unrelated files.
- Prefer pure functions (inputs in, result out, no hidden global state) for calculations, formatting, and validation.

## 5. Living Maps (Update in the Same Turn)
- Whenever you **create, rename, or delete** any code file, immediately update `docs/FILE_MAP.md` in the same turn.
- Whenever you **add, change, or remove** any API endpoint, immediately update `docs/API_MAP.md` in the same turn.
- Never leave maps out of sync with the code.

## 6. Execution & Security Discipline
- Implement ONLY the requested slice from `docs/PLAN.md`. Do not refactor untouched files.
- Never hardcode API keys, tokens, or secrets; read from environment variables only.
- Run the project build/type-check command after finishing each slice, fix any errors, and mark completed items `[x]` in `docs/PLAN.md`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
