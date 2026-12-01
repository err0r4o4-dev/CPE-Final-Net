# CPE330 Exam Studio

A web app for practising the CPE330 _Data Communications and Computer Networks_ final exam: all 80 original questions plus 20 supplementary questions (Cryptography, Cyber Attack Lifecycle), with verified answers, explanations, and page-level references to the lecture slides.

Static React app with no backend. Progress is stored in the browser's `localStorage`.

## Features

| Area          | What it does                                                                                                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard     | Total / answered / first-try correct / accuracy, per-chapter progress, latest exam, questions to review, resume                                                                                                                                         |
| Practice mode | One question at a time → **Check answer** → correct/incorrect, explanation, per-choice notes, key concept, references, deep link into the PDF. Resumes after refresh                                                                                    |
| Exam mode     | Answers hidden until submission, flags, navigator, optional timer with 5-minute warning and auto-submit, confirmation for unanswered questions, double-submit protection, state survives refresh, results with chapter breakdown and full answer review |
| Quiz config   | 10/20/40/all, chapters, original or shuffled question order, shuffled choices (scoring stays bound to the original choice id), timer, only incorrect / bookmarked / unanswered                                                                          |
| Question bank | Search, filter by chapter, attempt state, and verification status; detail page with reveal and bookmark                                                                                                                                                 |
| Materials     | PDF.js viewer, lazy-loaded, renders one page at a time via HTTP range requests; zoom, fit width, fullscreen, deep links like `/materials/chapter-20?page=13`                                                                                            |
| Review        | Incorrect, bookmarked, unanswered, exam history, chapter performance, retry, reset with confirmation                                                                                                                                                    |

### Metric definitions (used everywhere)

- **Completion** = questions answered at least once ÷ all questions
- **Accuracy** = questions whose _first_ answer was correct ÷ questions answered
- **Needs review** = questions whose _most recent_ answer was wrong
- **Exam score** = correct ÷ questions in that exam (unanswered count as wrong)

## Content

- `src/data/questions/part1..4.ts` — the 80 questions, transcribed from the scanned exam pages. Choices are verbatim; Thai labels are ก–จ.
- `src/data/questions/part5.ts` — supplementary questions 81–100 (Ch30 Cryptography, Ch29 Cyber Attack Lifecycle). They are not in the exam PDF, so `examPage`, `textbookPage` and `originalAnswer` are `null`; answers were checked against the rendered slides.
- `src/data/documents.ts` — document manifest with stable IDs (`chapter-20`, …). Titles were checked against each PDF's title slide.
- `docs/CONTENT_AUDIT.md` — generated audit: method, statuses, open issues, and the full inventory.
- Every question is validated by a Zod schema at load time and by `tests/data`.

## Running locally

Requires Node ≥ 20.

```bash
npm ci
npm run materials:sync   # copies the workspace PDFs to public/materials/<id>.pdf (git-ignored)
npm run dev              # http://localhost:5173
```

`materials:sync` searches the workspace recursively, handling Thai names and special characters. It never modifies the originals. Without it the app still works; only the PDF viewer shows an error state.

## Scripts

| Command                             | Purpose                                                    |
| ----------------------------------- | ---------------------------------------------------------- |
| `npm run lint`                      | ESLint                                                     |
| `npm run typecheck`                 | `tsc` (strict)                                             |
| `npm test`                          | Vitest unit + data-integrity tests                         |
| `npm run test:e2e`                  | Playwright (builds and previews, desktop + Pixel 7)        |
| `npm run build`                     | Production build to `dist/`                                |
| `npx tsx scripts/generate-audit.ts` | Regenerate `docs/CONTENT_AUDIT.md`                         |
| `node scripts/extract-pdfs.mjs`     | Re-extract PDF text/page counts into `.extract/` (dev aid) |

## Architecture

```text
src/
  app/            routing, theme, document title
  components/     layout (AppShell) + ui (shadcn-style: Button, Badge, Dialog, Switch, Progress)
  data/           schema.ts (Zod), documents.ts (manifest), questions/ (bank)
  features/       dashboard, quiz (shared), practice, exam, question-bank, review, materials, progress
  hooks/          useStoredState (validated localStorage), useAppData, useMediaQuery
  lib/            quiz engine (selection/shuffle/score), progress metrics, storage schemas
tests/  data/  unit/  e2e/
```

Why this shape: the brief asked for a static MVP, so there is no server state. The question bank, document manifest, audit, and logic live in separate modules. Storage is versioned and schema-checked, so corrupt data falls back safely. pdf.js is split into its own chunk and loaded only when the viewer opens.

**Exam mode is a learning simulation, not a secure exam.** Questions and answers ship in the client bundle.

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the Dockerfile, Nginx, Coolify, and document privacy.
