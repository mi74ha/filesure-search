# Company search page for filesure.in

**User:** Monisha (monishika)  
**Created:** 12/29/2026 19:19  
**Updated:** 12/29/2026 19:20  
**Exported:** 12/29/2026 21:12  
**Link:** [https://claude.ai/chat/9966db11-8088-3a5c-b550-65a50e08f799](https://claude.ai/chat/9966db11-8088-3a5c-b550-65a50e08f799)  

## User:
12/29/2026 19:19

> File: companies.csv

ROLE
You are a senior front-end engineer and product designer. Build a production-quality company search page for filesure.in, used by CAs, lawyers and business owners.

DATA
companies.csv (attached, 600 fictional companies). Columns: company_number, name, old_name (often empty), state, incorporated (YYYY-MM-DD), status (Active, Strike Off, Amalgamated, Under Liquidation), paid_up_capital_inr.
Inspect the data first and report duplicate names, near-twins and old names that match another company's current name.

STACK
Static HTML, CSS and vanilla JavaScript modules. No backend, no build step. Load the CSV client-side. Keep data loading, search logic and UI in separate files.

SEARCH
- Search name, old_name and company_number.
- Normalise case, punctuation and spacing; treat Pvt/Private, Ltd/Limited, (India)/India as equivalent.
- Tolerate typos, missing or swapped letters, partial words and word order (token-based Damerau-Levenshtein or similar).
- Rank: exact number > exact name > prefix > current-name fuzzy > old-name fuzzy.
- Label old-name matches ("Formerly ...") and highlight matched text.
- Avoid irrelevant results: generic words (Private, Limited, India) must carry little weight.
- Debounce input.

UI AND UX
- Clear first-time experience with no instructions; clickable example searches.
- Each result shows name, old name, company number, state, status, incorporation date, company type (Private/Public) and paid-up capital in Indian format (₹1,42,00,000), so near-twins are distinguishable.
- State and status filters with counts, removable chips, "Clear all".
- Result count, pagination or "Show more", shareable URL state, copy company number.
- Mobile-first, responsive from 360px; consistent type scale, spacing and restrained palette; status never shown by colour alone.
- Accessible: labels, keyboard navigation, visible focus, ARIA live result count, WCAG AA contrast.

EDGE STATES
Design: loading, CSV load failure with retry, empty query, very short query, no results (suggest closest names, remove filters, check number), filters hiding matches (say how many), very long input, symbols only. Escape all user input.

TESTS
Write automated tests for the search logic and run them. Include:
- "blupeak infra" finds Bluepeak Infra
- "Everline Foods" finds Quillon Agro India via its old name
- "Harbourly Electricals" ranks current names above old names
- "Manthan Logistics" shows all same-named companies distinctly
- a full and a partial company number
- gibberish returns no results

DELIVERY
1. State your plan and key trade-offs in under 15 lines, then build without waiting.
2. Run tests, open the page at 360px and 1440px, fix what fails, and report what you fixed and what you could not verify.
3. Write README.md: architecture, data flow from keystroke to result, ranking rules, decisions, limitations.
4. Push to a public GitHub repo and deploy to GitHub Pages or Vercel. Give me both links and confirm the live one opens without sign-in. If you lack access, give exact steps. Never invent a link.
Devolop me a website with required details above in prompt and csv and help to host the website via github


## Assistant:
12/29/2026 19:20

> **Thinking:**
> Reading memory, skills and data for the build.
> 
> Deciding whether the build counts as a page or app.
> 
> Comparing name records for duplicates and spelling variants.
> 
> Deciding how to match company names by core spelling.
> 
> Designing the search tiers and token matching.
> 
> Designing search suggestions and result highlighting.
> 
> Wrapping up the file checks and packaging the results.
> 
> Adding examples and noting how matches were normalised.

I'll check the data first, then build the search site, test it, and set out the GitHub Pages steps.

📎 **filesure-company-search** — `filesure-company-search.zip` (application/zip)

I built the site (`filesure-company-search.zip`), but **I couldn't push or deploy it** because I have no network or GitHub access here, so there are no links yet.

**Plan and trade-offs**
- Plain HTML, CSS and JavaScript, with data, search and UI in separate files.
- The browser scans all 600 rows on each search. This is simple, but a much larger list would need an index.
- Short words and numbers in names get no typo tolerance, which cuts irrelevant results.

**What's in the data** (company numbers are all unique)
- 138 names are each shared by more than one company, ignoring punctuation and Pvt/Ltd spelling. "Manthan Logistics Private Limited" is one.
- 132 groups of near-twins differ only by words like "India", "Private" or "Limited".
- 90 companies have an old name, and 77 of those resemble another company's current name, again ignoring those words.

**Test results**
- All 7 search tests pass, including your examples.
- At 360px and 1440px there was no sideways scrolling or page errors. Filters, keyboard focus after filtering, the shareable URL, long or HTML-like input and retry after a failed load worked. No fixes were needed in these checks.

**Not verified:** real phones, Safari, Firefox, screen readers, the copy button, a measured WCAG contrast check and the live deployment. I looked at the 360px screen, but not the 1440px screenshot.

**Put it online with GitHub Pages**
1. Unzip the file.
2. On github.com, choose **New repository**, name it `filesure-search`, select **Public** and create it.
3. Click **uploading an existing file**, drag in everything *inside* the unzipped folder (keeping `js` and `tests` as folders), then **Commit changes**.
4. Go to **Settings → Pages**. Under Source choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
5. After a few minutes the Pages screen shows your live link. Open it in a private window to confirm it works without signing in.

If something fails at any step, send me the error or a screenshot.



---
Powered by [Claude Chat Export](https://claudechatexport.com)
