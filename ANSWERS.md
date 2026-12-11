# Answers

- **Name:** Kunal Gupta
- **Email** (the one you applied with): kunal.gupta.91165@gmail.com
- **Phone** (optional): 9818479466

## 1. What did you need to research, and how did you do it?

I researched U.S. installed-price ranges and common add-ons, then used those as a sanity check for a demonstration estimator. Shops differ in what they bundle into a per-square-foot price, so these are illustrative defaults, not a local fabricator's quote. The model shows its assumptions as separate material/fabrication, edge, cutout, backsplash, and installation lines. Its 10% waste setting is a simple-layout starting assumption; complex slab nesting, seams, and vein matching can increase waste substantially.
- [Stonify's 2026 U.S. countertop cost overview](https://www.stonify.io/resources/industry-knowledge/countertop-cost-overview) explains the difference between installed rates and itemized extras.
- [Stonify's pricing add-ons guide](https://www.stonify.io/resources/industry-knowledge/pricing-add-ons) gives example edge, cutout, backsplash, and service ranges. These ranges are broad market references; the values in `frontend/src/pricing.ts` are prototype defaults and should be replaced with a shop's own rate card before quoting customers.

## 2. How did you decide what to charge for, and how?

I modeled the quote around six real-world shop line items in `frontend/src/pricing.ts`:
1. **Material & Fabrication (with 10% slab waste):** Net sq ft × 1.10 × material rate ($35–$125/sq ft).
2. **Finished Edge Profile:** Charged *only* on exposed/finished edges (not wall edges), calculated in linear feet ($0/ln ft for Eased, $12 for Half Bullnose, $18 for Full Bullnose, $25 for Ogee, $45 for Mitered).
3. **Corners:** Outer corners can be clicked to cycle Square ($0), Radius ($35), or Clipped ($45); inside corner transitions on L- and U-shapes add $25 each.
4. **Cutouts:** Draggable Undermount Sink ($250), Drop-In Sink ($150), Farmhouse Sink ($325), Cooktop ($175), and Extra Faucet Hole ($25).
5. **4" Matching Backsplash:** Optional $18/ln ft along wall (unfinished) edges.
6. **Laser Templating & Installation:** Optional $350 flat fee.

## 3. How did you use AI? Where did it help, and how did you lead it?

I used an AI coding assistant to scaffold the SVG 2D countertop canvas (`CounterCanvas.tsx`), the pricing engine (`pricing.ts`), and the updated .NET 8 `Job` model and endpoints. I directed the architecture by deciding that wall edges vs. finished edges must be toggleable directly on the 2D drawing (since shops only polish exposed edges and put backsplash on wall edges), and that cutouts should be draggable on the canvas.

## 4. What would you ask an industry expert to check or improve this?

I would ask a fabricator:
- How they handle **slab-level nesting & seam placement** (e.g., when an L-shape leg exceeds a standard 120"×55" slab and requires a seam).
- Whether **minimum square-footage charges** or **remnant pricing** apply to small bathroom vanities.
- How **waterfall edges** and **full-height backsplashes** are typically quoted in their shop.

## 5. What did you leave out, and what would you work on next?

I left out non-90° angled legs, freehand polygon drawing, and slab-sheet nesting/seam visualization. Next, I would add seam placement lines on the 2D canvas, a printable/PDF customer quote view, and a shop admin settings page to customize material/edge rates.

## 6. Testing and verification

I verified the project locally with Docker and the browser:

- `docker compose run --rm api dotnet test ../CounterQuote.Api.Tests/CounterQuote.Api.Tests.csproj` — **2 passed, 0 failed**.
- `npm run build` in `frontend/` — TypeScript check and Vite production build passed.
- The API started against the existing local database after the migration change; its saved jobs remained readable.
- A temporary database using the earlier `EnsureCreated()` schema upgraded at startup, kept its saved quote row, and recorded the current migrations.
- A fresh unzip of `kunal-gupta.zip` built and started both Docker services. The frontend and Swagger pages responded, and `/api/jobs` returned both seeded sample jobs.
- `http://localhost:5080/swagger/index.html` — API endpoint responded successfully.
- `http://localhost:5173` — frontend loaded and displayed the seeded saved quotes.
- Browser smoke test: opened a new quote, entered a customer/job name, switched through Rectangle → L-Shape → U-Shape, changed the material to Marble, added a Drop-In Sink, confirmed the live area and price breakdown changed, and saved the quote successfully.
- The saved U-shape quote reopened at `/jobs/3` with its layout, cutouts, material, line items, and total intact.

During verification, the backend tests initially exposed a missing Entity Framework migration for the current `Job` fields. I added `SyncCurrentModel`, wired migrations into startup with a compatibility upgrade for earlier databases, reran the test suite, and confirmed all API tests pass. The generated QA smoke-test row is local runtime data only; the submitted source package does not include `node_modules`, `bin`, `obj`, or the local SQLite database.

## How to run it

From a fresh unzip of `kunal-gupta.zip`:

**With Docker (recommended):**
```bash
cd counter-quote
docker compose up --build
```
Then open `http://localhost:5173`.

**Without Docker (.NET SDK 8+ and Node 20+):**
1. Terminal 1: `cd counter-quote/backend/CounterQuote.Api && dotnet run`
2. Terminal 2: `cd counter-quote/frontend && npm install && npm run dev`
3. Open `http://localhost:5173`.

## What we should know to evaluate it

- Click **+ New Counter Quote** to open the interactive 2D designer.
- Switch between **Rectangle**, **L-Shape**, and **U-Shape** and adjust dimensions in inches.
- **Click any edge** on the SVG canvas to toggle it between **Finished (blue)** and **Wall (dashed gray)**—watch the edge profile and backsplash prices update live.
- **Click any outer corner** to cycle Square → Radius → Clipped.
- **Add cutouts** (sinks, cooktops, faucet holes) and **drag them** around the countertop.
- **Database note:** Migrations are applied automatically at startup. Existing databases created by earlier `EnsureCreated()` builds are upgraded in place.

## Screenshots

- `screenshots/01-quotes-list.png` — Saved quotes dashboard
- `screenshots/02-designer-new-quote.png` — Interactive 2D L-shape designer with live itemized quote
- `screenshots/03-saved-quote.png` — Saved quote detail view
