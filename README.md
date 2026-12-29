# Company search

Static search over 600 fictional companies. No backend, no build.

Run: `python3 -m http.server`, then open http://localhost:8000. Test: `npm test` (Node 20+).

## Architecture
- `data.js`: fetches and parses the CSV
- `search.js`: normalisation, matching, ranking, suggestions (no DOM)
- `ui.js`: state, URL, rendering

## From keystroke to result
Input → 150 ms debounce → state and URL update → `search()` scans the index built at load → state/status filters → 20 cards rendered as text nodes.

## Ranking
1. Exact company number
2. Exact current name
3. Name prefix, or partial number (4+ characters)
4. All distinctive words match the current name (exact, prefix or Damerau-Levenshtein typo; any order)
5. Same match against the former name

Private/Pvt and Limited/Ltd are equal. These and India only break ties. Words under 4 letters get no typo tolerance; 4–7 allow 1 edit; 8+ allow 2.

## Data findings
- 132 names are shared exactly, across 308 rows
- 177 near-twin groups once Pvt, Ltd and India are ignored
- 53 former names equal a current name (Pvt=Private); 77 if Ltd and India are also ignored

## Decisions
- Linear scan: simple and fast enough for 600 rows
- Company type is read from PTC/PLC in the number
- Native selects for filters: keyboard support built in

## Limitations
- One word joined or split ("bluepeakinfra") does not match
- One state and one status at a time
- Back button does not step through earlier searches
- Not tested with a screen reader, on real phones or in Safari/Firefox; contrast not audited with a tool
