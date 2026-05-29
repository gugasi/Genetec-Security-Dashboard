# Genetec Security Operations Dashboard

A security event monitoring dashboard built for the Genetec React Developer technical assessment. Three fully reusable components — DataGrid, Timeline, EventForm — wired together in a single-page demo app with 150+ mock events and a tiny animated mascot.

---

## Quick start

```bash
npm install
npm run dev        # → http://localhost:5173
npm run build      # production bundle
```

Node.js 18+ recommended.

---

## Components

### DataGrid
Powered by **TanStack Table v8**.

| Feature | How |
|---|---|
| Sorting | Click any column header; `aria-sort` updates for screen readers |
| Global search | Full-text across type, location, description |
| Column filters | Dropdown filters for Type and Severity |
| Column visibility | Checkbox row lets you hide/show any column |
| Pagination | Client-side; 10 rows per page by default |
| Loading state | Spinner row with `aria-hidden` spinner glyph |
| Empty state | "No events match your filters" row |
| Error state | Warning row surfaced via the `error` prop |
| Keyboard | Each row is `role="button"` with Enter / Space to open details |

TanStack Table was chosen over a hand-rolled table because it gives sorting, filtering, and pagination as composable headless hooks — no style opinions, no bundle weight beyond what you use. The column-visibility feature directly satisfies the spec's hide/show/label/accessor requirement with zero extra code.

---

### Timeline
Events grouped **by day** (newest first).

Day was chosen as the grouping unit because it maps directly to how security operators think about incidents — "what happened yesterday?" — and because Genetec's own Security Center uses a day-scoped audit trail. Hour-level grouping would fragment long quiet periods; week-level would collapse too much.

| Feature | How |
|---|---|
| Arrow Down / Up | Move between events within a day; spills into adjacent day at boundary |
| Arrow Right / Left | Move through the flat chronological list across all day groups |
| Enter / Space | Open event detail modal |
| Screen reader | Hidden `role="status" aria-live="polite"` region announces every focus change |
| Roving tabindex | Exactly one item carries `tabIndex={0}` at any time; all others are `-1`. Browser focus is moved programmatically via `element.focus()` inside a `useEffect` so the DOM update completes before focus is called. |

---

### EventForm (Add / Edit Event)

| Feature | How |
|---|---|
| Controlled inputs | All fields driven by a single `formData` state object |
| Validation | Required: title, date, location, description |
| Error messages | Inline `<span>` beneath each invalid field, cleared as you type |
| Focus on error | `useRef` on each input; first invalid field receives `.focus()` on submit |
| Cancel flow | `onCancel` prop; closes the modal without touching state |
| Success region | `role="status" aria-live="polite"` div — visible for 1.2 s, then `onSubmit` fires |

---

## App

A single-page layout with two view modes (Grid / Timeline) toggled from the toolbar. One shared Zustand store (`useEventsStore`) holds all events so adding a new event via the form immediately appears in both views.

**"+ New Event"** opens the form in a Framer Motion modal. On success, the new event is prepended to the store, which means it lands at the top of the grid (sorted newest-first by default) and at the top of the Timeline under today's date group.

---

## State & data

**Zustand** was chosen for state management. The entire event list lives in one flat Zustand store. Zustand was preferred over React Context because:

- No Provider nesting or `useReducer` boilerplate
- Selectors are stable references by default — components only re-render when their slice of state actually changes
- The store is a plain JS module; easy to extend with middleware (persist, devtools) later

**Mock data** — `src/data/mockEvents.ts` generates 150 events with:
- Timestamps spread randomly over the past 14 days
- Four event types (motion_alert, door_access, plate_read, alarm_trigger)
- Four severity levels
- Location strings and event-specific detail objects (badge IDs, camera IDs, plate strings)

---

## The daemon

A fixed bottom-right mascot that reacts to the active event count in real time.

```
0 events  → calm, stars twinkle, slow tail wag
1–3       → awake and typing (amber glow)
4–6       → typing fast (orange glow, faster pulse rings)
7+        → full panic — red glow, CRT screen flickers, tail a blur
```

Implementation notes:
- Every visual property (glow colour, eye height, animation speed, blush opacity) is driven by a **CSS custom property** overridden per severity class. One set of rules, four personalities — no JS style objects at runtime.
- The mini laptop screen has a CRT **scanline overlay** (a `repeating-linear-gradient`) and a blinking block cursor, both pure CSS.
- **Floating code glyphs** (`01`, `/>`, `{}` …) are absolutely-positioned `<span>` elements whose `animation-delay` and `animation-duration` are set inline so each particle drifts at a slightly different rate.
- Clicking the daemon opens a status panel (Framer Motion AnimatePresence).
- Periodic **speech bubbles** surface status quips from a pool — the interval shortens as severity rises.
- The outer `<button>` element (not a `<div>`) ensures the mascot is keyboard-reachable and has a descriptive `aria-label`.

---

## Tech stack

| Package | Purpose |
|---|---|
| React 18 | UI |
| TypeScript | Type safety across all components and mock data |
| Vite | Dev server + build |
| Zustand 4 | Global event store |
| TanStack Table 8 | Headless data-grid logic |
| date-fns 2 | Date formatting and grouping utilities |
| Framer Motion 10 | Modal enter/exit and daemon widget animations |
| CSS Modules | Scoped styles — zero runtime overhead |

---

## Accessibility notes

- All interactive elements are focusable and keyboard-operable
- Sort state on table headers is exposed via `aria-sort`
- Screen reader announcements on Timeline navigation via `aria-live="polite"`
- Form errors linked to inputs via visible labels; first invalid field auto-focused on submit
- Severity and status badges use colour + text (not colour alone)
- The daemon mascot carries a full descriptive `aria-label`; its decorative children are `aria-hidden`

The project follows WCAG 2.1 AA guidelines as closely as practical for a client-side mock-data demo.

---

## Browser support

Chrome 108+, Firefox 110+, Safari 16+, Edge 108+

---

*Built by **Guram Sikharulidze** as a technical assessment for Genetec — React Developer role, Vienna.*
