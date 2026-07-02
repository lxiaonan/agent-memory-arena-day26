# Agent Memory Arena

## Project Context

Day 26 of the Daily Practical Sites series. This is a local-first frontend tool for developers who use Codex, Claude Code, Cursor, or other coding agents and need to keep durable memory across messy multi-turn sessions.

## Product Decomposition

- User job: turn a pasted AI coding transcript into reusable memory records.
- Success outcome: the user has a filtered vault of decisions, failures, preferences, and handoff notes that can be exported as Markdown or JSON.
- Input objects: plain text transcript, optional JSON memory archive.
- Output objects: local memory vault, scored candidates, Markdown handoff pack, JSON archive.
- State transitions: transcript -> extracted candidates -> saved vault -> filtered handoff pack -> export/import.
- Error path: invalid JSON import writes a visible error message to the export box without clearing existing vault data.
- Information architecture: three-pane workbench with input, review, and vault/export panes. This avoids a generic hero-plus-card layout and matches the task flow.

## Frontend-Design Pass

- Target user: AI-heavy developers and product builders who lose decisions, preferences, and failure lessons across agent sessions.
- Aesthetic direction: dense research-lab console, paper ledger texture, table-like memory rows, restrained status colors.
- Typography: narrow uppercase display headings with a readable sans body and monospace metadata.
- Color tokens: paper, ink, muted, teal green for durable memory, red for failures, ochre for preferences, blue for decisions.
- Layout strategy: non-card three-pane workflow with bounded scroll regions and stable row dimensions.
- Motion plan: small hover lift and focus rings only; the tool should feel precise rather than decorative.
- Anti-generic decision: no purple gradients, no oversized landing hero, no repeated card grid, no fake AI promise.
- Accessibility checks: visible focus states, labelled controls through text, high contrast status badges, responsive single-column fallback.

## Implementation Notes

- Stack: Vite + TypeScript + vanilla DOM.
- Persistence: `localStorage` under `agent-memory-arena-day26`.
- Core logic: deterministic transcript parsing with keyword classification, score heuristics, CJK-tolerant whitespace-normalized search, JSON import/export, Markdown handoff export.
- Deployment: Vite base is `/agent-memory-arena-day26/` for GitHub Pages.

## Commands

```bash
npm install
npm run dev
npm run build
```
