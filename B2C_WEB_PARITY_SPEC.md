# Mobile ↔ Web B2C Parity Spec

**Audience:** mobile engineer migrating `JETT-VISA-APP` to match how `JETT-VISA-WEB` consumes the B2C API.
**Source-of-truth refs:**
- B2C API contract: `JETT.VISA.B2C.Api/docs/api/homepage.md`, `docs/api/visa-pdp.md`
- Web reference impl: `JETT-VISA-WEB/src/lib/b2c/homepage.ts`, `src/app/api/b2c/homepage/route.ts`
- Mobile entry point: `JETT-VISA-APP/src/services/b2cService.ts`, `src/hooks/useHomepage.ts`
- Last verified: 2026-05-25

This is a concrete diff + migration plan. Each section names a divergence and the exact change required.

---

## 2026-05-25 implementation status on `main-2`

The mobile app has been updated in local commits on top of `main-2` to close the audited B2C parity gaps that were safe to fix without changing backend contracts:

- `b2c: align mobile commercial defaults with web`
  - `musafir.com` no longer forces default nationality.
  - `in.musafir.com` keeps IN residency and IN nationality.
- `b2c: reuse homepage countries for mobile pickers`
  - Homepage country/nationality/residency picker surfaces now prefer `homepage.Countries`.
  - Avoidable duplicate B2C country-list fetches were removed from the homepage path.
- `b2c: update mobile PDP contract types`
  - PDP types now include web-parity fields such as `Terms`, `Faqs`, appointment fields, `ProcessingName`, and option-level `Terms`/`Faqs`.
  - `VisaDetailsRequest` supports `SkuId?: string`.
  - Destination list mode is preserved: fetch all SKUs with `IsoCode2` only, not `SkuId`/`SkuCode`.
- `b2c: align mobile PDP option rendering with web`
  - PDP option labels use web-style processing names.
  - Option selection updates the active SKU by `SkuId`/`SkuCode` and refreshes PDP-derived documents, terms, FAQs, inclusions, exclusions, and hero processing labels.
  - Mobile no longer shows the fallback "subject to approval" badge where web has no option badge.
  - Top destination and PDP processing labels preserve web-style ranges such as `4-5 days`.
- `b2c: cap mobile price list preview`
  - Included/excluded preview cards show two items for the active tab.
  - "View full list" appears only when the active tab has more than two items.
- `b2c: fix mobile PDP sticky overlap`
  - Removed the PDP FAQ "Ask anything" CTA from the inline FAQ section.
  - Removed the large FAQ bottom spacer.
  - Processing-speed cards in the sticky apply bar are horizontally scrollable when more than two matching options are available.
  - Added extra PDP scroll bottom padding, but the More destinations section can still appear partially behind the sticky apply bar on small mobile viewports. This remains a known UI follow-up.

Pricing inclusions/exclusions and document behavior should continue to follow the web PDP implementation. Do not "fix" mobile away from web unless source code proves a real mismatch.

---

## Goal

Mobile and web should consume the same B2C contract with the same semantics. Today both apps hit the same `/v1/homepage` aggregate endpoint and the same JWT auth surface, but they differ on:

1. **Single-call discipline** — web fires `/v1/homepage` once per page; mobile fires it 3+ times.
2. **Endpoint surface** — mobile still calls retired/legacy paths web has dropped.
3. **Commercial context resolution** — web is gateway/header-driven; mobile is static-config-driven.
4. **Per-SKU FE projection** — web splits cards per-SKU on filter activation; mobile doesn't.
5. **PDP migration** — web is wired for `/v1/visa/pdp` + `/v1/visa/sku/details`; mobile still calls the legacy GenX/Strapi `v1/visa/sku/select`.

The B2C API contract itself is the same for both — this spec is FE-only.

---

## 1. Single-call discipline for `/v1/homepage`

**Web does:** one `/v1/homepage` call per page-load, server-rendered in `getHomepageDiscoveryData` (`src/lib/b2c/homepage.ts:489`), refetched on the client only when `(nat, res, language, entity, channel)` changes via the `/api/b2c/homepage` proxy route.

**Mobile does today:** the right architecture exists (`useHomepage` hook + `HomepageProvider` context in `src/hooks/useHomepage.ts`) but **three components bypass it** and call `getHomepage(...)` directly:

| File | Line | Action |
|---|---|---|
| `src/components/homescreen/NationalityFullView.tsx` | 66 | Replace direct `getHomepage(...)` with `useHomepageContext()` |
| `src/components/homescreen/NationalityWidget.tsx` | 171 | Same |
| `src/components/homescreen/TopDestinations.tsx` | 173 | Same |

**Fix:**
1. Verify `HomepageProvider` is mounted at the `DashBoard` (home screen) tree root — it should wrap every consumer.
2. Replace each direct `getHomepage(...)` call with `useHomepageContext()`. Read `data`, `loading`, `error` from the context.
3. Use the existing selectors from `useHomepage.ts` (`selectTopDestinations`, `selectAllDestinations`, `selectVisaModeChips`, `selectProcessingChips`, `selectCountries`) — don't re-derive.
4. Remove the duplicate fetch logic in each of those three components.

**Why it matters:** `/v1/homepage` dispatches 18 sub-queries server-side. Firing it 3× per page-load triples the BE load and the rate-limit accounting (`B2C_Standard_Policy` is 1000/min per `(clientId, IP)` — wasteful, eventually a 429 risk on slow Atlas reads).

**Refetch rules** (must match web):

| FE action | Refetch `/v1/homepage`? |
|---|---|
| Nationality changes | **Yes** |
| Residency changes | **Yes** |
| Language changes | **Yes** |
| Domain/entity/channel changes | **Yes** |
| User taps a visa-mode chip | No — filter `Skus[]` client-side (see §4) |
| User taps a processing-time chip | No — same |
| User taps a continent tab | No — read from `DestinationsByContinent[continent]` |
| User toggles "show top destinations" | No — read from `TopDestinationsByContinent[continent]` |
| User types in destination search | No — filter `Destinations` map / `Countries` list in memory |
| User opens PDP for a destination | No — that's a separate `/v1/visa/pdp` call |

---

## 2. Endpoint surface: drop retired routes

**Web uses (only these):**
- `GET /v1/homepage` — homepage aggregate
- `GET /v1/visa/pdp` — PDP aggregate
- `POST /v1/visa/list` — visa list per destination (not currently used by web homepage; legitimate for non-homepage flows)
- `POST /v1/visa/sku/details` — SKU details for sub-flows (compare, change-visa, deep-link)
- `POST /v1/cache/invalidate` — admin only
- `GET /v1/master/country` + `country/search` + `visamodes` + `visapurpose` — lookup utilities (web doesn't call these directly because the homepage aggregate already includes `Countries` and `VisaModes` inline)
- `POST /v1/auth/token`, `POST /v1/auth/refresh` — JWT flow

**Mobile uses today (in `b2cService.ts`):**
- ✅ `GET /v1/homepage` — good, keep
- ✅ `POST /v1/visa/list` — good, keep
- ✅ `POST /v1/auth/token`, `POST /v1/auth/refresh` — good, keep
- ⚠️ `GET /v1/master/country` + `country/search` + `visamodes` + `visapurpose` — **OK to keep** for full country picker / autocomplete / lookup; not a divergence
- ❌ `GET /v1/home/topdestination` — **retired by BE 2026-05-17** (returns 404). Use `homepage.TopDestinationsByContinent` from the aggregate.
- ❌ `GET /v1/destinations*` — **retired**. Use `homepage.Destinations` / `homepage.DestinationsByContinent`.
- ❌ `GET /v1/visa/countries/destinations` — **retired**. Same.
- ❌ `GET /v1/visa/sku/selectbymode` — **retired**.
- ❌ `GET /v1/visa/country/details`, `/v1/visa/documents`, `/v1/visa/steps` — **retired**. Use `/v1/visa/pdp` which aggregates all three.
- ❌ `getSkuDetails` declared in `b2cService.ts:323` but **never called by any component**. Either wire it up (see §5) or remove.

**Fix:** grep for each retired path in `src/`, replace the call with the corresponding selector over the `useHomepage` context. If you find a path that's not in the "keep" list above, it's either retired or about to be — check `JETT.VISA.B2C.Api/CLAUDE.md` "Removed fan-out routes" section.

---

## 3. Commercial context resolution

**Web does:** gateway/header-driven. `getB2CServerConfigForRequest` reads `B2C_ENTITY_ID` + `B2C_DOMAIN` from server env (`config/b2c/local.env`), optionally overridden by a host-scoped `b2c-domain-override` cookie set by the dev domain switcher. Forwarded to B2C API as headers (`X-Entity-Id`, `X-B2C-Domain`). The B2C API resolves the channel UUID from `Channels.Domains` + `Channels.EntityId`.

**Mobile does today:** static profile in `app.json.b2c` (selected via `npm` script writing to it from `config/b2c/local.json`). `entityId` + (optional) `channelId` sent as query string params on `/v1/homepage`:

```
GET /v1/homepage?nat=IN&res=AE&language=en-US&entityId=69b8f6a…&channelId=...
```

**This is OK.** The B2C API accepts both header-style (gateway path) and query/body-style (direct/local-fallback path). Mobile is on the query path; that's the supported fallback for any non-gateway caller.

**But there is one divergence to close:** mobile sends the channel as an explicit `channelId` query param. Web sends only `domain` (via header) and lets the BE resolve the channel UUID from `Channels.Domains` + `EntityId`. The mobile profile should follow the same pattern — store `domain` + `entityId`, send `domain` to the API, let the BE resolve.

**Fix:**
1. Mobile profile (`config/b2c/local.json`, `config/b2c/qa.json`) already has a `domain` field (e.g. `"musafir.com"`). Good.
2. In `b2cService.ts:getHomepage` (and other endpoints that take commercial context), send `domain=` as a query param **instead of** `channelId=` when the profile has a domain. Keep `channelId=` as an explicit override path.
3. The BE will resolve the channel UUID server-side, same as it does for web.

This isn't strictly required (the current `channelId` path works), but it removes a divergence where mobile and web could end up resolving to different channels for the same domain.

---

## 4. Per-SKU FE projection (visa-mode + processing-time filter chips)

**Web does:** when the user taps a visa-mode chip ("Tourist") or processing chip ("Instant"), web's `selectDestinationCards` (`src/lib/b2c/destination-filter.ts`) walks each destination's `Skus[]` array, filters by `visaMode`/`processingId`, picks the cheapest matching SKU, and re-projects the destination card's displayed price + processing label to that SKU. **No network call**. The destination stays as one card; its visible metadata reflects the active filter.

**Mobile does today:** doesn't consume `Skus[]` at all. `TopDestinations.tsx:198-220` reads top-level `StartingPrice` + `GetVisaDays` + `VisaType` and displays them flat. No filter chips for visa-mode or processing on the homepage.

**Decision point:**
- **If mobile is NOT adding visa-mode / processing-time filter chips on the homepage:** skip this section. `StartingPrice` already reflects the cheapest collapsed product (BE-side traveler-type collapse means it's never a CHD/INF fare). Mobile silently benefits.
- **If mobile IS adding those chips:** port the web logic. Three files to copy as pure functions, no React dependency:
  - `JETT-VISA-WEB/src/lib/b2c/destination-filter.ts` → mobile `src/lib/b2c/destination-filter.ts`
  - `JETT-VISA-WEB/src/lib/b2c/processing-buckets.ts` → mobile `src/lib/b2c/processing-buckets.ts`
  - `JETT-VISA-WEB/src/lib/b2c/__tests__/destination-filter.test.ts` → mobile `__tests__/destination-filter.test.ts` (Jest instead of Vitest)
  - Mobile `b2cTypes.ts` already declares `DestinationSummary.Skus?` (line 250) — the wire shape is in place.

Reference: `Visa-b2c/MOBILE_SKU_CONTRACT_HANDOFF.md` (workspace root) documents the BE contract that was verified safe for mobile when this shipped on web.

---

## 5. PDP + sku/details migration

**Web does:** has `/v1/visa/pdp` scaffolding in place under `src/app/__pdp-*-preview/`. The aggregate endpoint exists on BE (shipped 2026-05-17). For PDP sub-flows (compare visas, change visa, deep-link to a specific SKU), web will call `POST /v1/visa/sku/details` directly with the new identifier-priority contract.

**Mobile does today:**
- `VisaSelectionModal.tsx:226` calls the **legacy GenX/Strapi** `v1/visa/sku/select?isoCode2=...` via `ApiService` (the OAuth1 gateway client). This is the old path; it predates the B2C API. **This is the biggest non-discovery divergence.**
- `b2cService.ts:323` declares `getSkuDetails(...)` but nothing imports it.

**Fix:**

**5a. Replace `VisaSelectionModal` legacy call.** Migrate from `ApiService.request('v1/visa/sku/select?isoCode2=...')` to `POST /v1/visa/sku/details` via `b2cService.getSkuDetails(...)`. The new request shape (per the just-shipped identifier-priority refactor):

```ts
// One of: SkuId, SkuCode, IsoCode2. Send the most specific you have.
// EntityId + ChannelId come from commercial context (gateway or fallback profile).
{
  Request: {
    Nationality: "IN",
    Residency: "AE",
    IsoCode2: "DE",        // list mode (returns all SKUs for DE)
    // OR
    SkuCode: "DE_TOUR…",   // single-SKU mode by code
    // OR
    SkuId: "sku-de",       // single-SKU mode by _id
    EntityId: profile.entityId,
    ChannelId: profile.channelId  // or send `domain` via the gateway path
  }
}
```

`VisaSelectionModal` currently uses the list mode (all SKUs for an `isoCode2`) — so the new call should send `IsoCode2: <code>` and no SkuId/SkuCode. Identical behavior, new endpoint.

Important workspace memory: when building the change-visa option matrix, **do NOT** also pass `SkuCode` — that narrows the response to one SKU and hides other options. List mode = `IsoCode2` only.

**5b. PDP page (whenever mobile wires it).** When mobile builds the equivalent of web's PDP page, use `GET /v1/visa/pdp?isoCode2=&nat=&res=&entityId=&channelId=&language=` — one round-trip returns the typed header, grouped product options with traveler-type prices, documents, and steps. Don't fan out to `/v1/visa/country/details` + `/v1/visa/documents` + `/v1/visa/steps` — those are retired (404 on BE).

**5c. Pricing display rule** (applies when consuming `sku/details` response):
- For display, use `Pricing.ChannelPricing[].AdjustedTotalAmount` (post-PricingAdjustments).
- Do NOT display `Pricing.ChannelPricing[].SellingPrice.TotalAmount` — that's the raw row before rule adjustments.
- The `Skus[]` per-destination price on the homepage aggregate is already adjusted — no separate handling needed for the homepage.

---

## 6. Auth / JWT

**Web does:** JWT client-credentials minted server-side, never reaches the browser. Refresh handled by the Next.js server.

**Mobile does:** JWT client-credentials minted in-app via `b2cService.ts`, stored in AsyncStorage (`b2c.jwt.tokens.v1`), attached as `Authorization: Bearer`, refreshes once on 401 via `/v1/auth/refresh`, single shared refresh promise to avoid concurrent refresh races. Falls back to re-mint on stale-refresh-token errors.

**This is fine.** Mobile can't put auth on a server. The only carry-forward is the existing repo note: AsyncStorage is acceptable for QA wiring; move refresh-token storage to Keychain/Keystore before production. See `JETT-VISA-APP/CLAUDE.md` "API layer" section.

**No code change required for parity.**

---

## 7. Caching / freshness

**Web does:** `b2cCachedGet` in-process map cache with TTL. Homepage call passes `ttlMs=0` (cache disabled for that one) so admin writes are reflected on next page load. Request deduplication within a single Next.js request still works via the in-flight map.

**Mobile does:** no FE-side caching. Every `useHomepage` re-fire hits the network. The hook polls AsyncStorage every 2s for traveler-context changes and re-fetches when nat/res changes (see `useHomepage.ts:83-103`).

**This is consistent enough.** Neither side caches the homepage today; both rely on the BE staying fast. The polling-every-2s pattern on mobile is a workaround for not having a storage event bus — keep it.

**No code change required for parity.** Optional cleanup: replace the 2s storage poll with an event emitter (`DeviceEventEmitter`) the nat/res save flows fire, so the hook doesn't poll when nothing changed.

---

## 8. Dev-only domain switcher (optional)

**Web has:** dev-only dropdown (top-left of homepage) that POSTs to `/api/b2c/domain-override`, setting a host-scoped `b2c-domain-override` cookie that flips between `musafir.com` (AE) and `in.musafir.com` (IN). Triggers a full reload.

**Mobile does not have:** equivalent. Switching profiles requires editing `config/b2c/local.json` (or running `node scripts/select-b2c-env.js qa`) and restarting the app.

**Optional fix:** add a dev-only modal/sheet in mobile that flips the in-memory `b2cConfig` and clears `b2c.jwt.tokens.v1` to force a fresh JWT mint under the new commercial context. Only matters if you regularly demo both AE and IN markets without restarting the dev build. Skip for production builds.

---

## Migration checklist (in priority order)

1. **[High] Single-call discipline** — wire the three components in §1 to `useHomepageContext()`. Removes 2 redundant `/v1/homepage` calls per home-screen load.
2. **[High] Drop retired routes** — grep `src/` for the paths in §2 and replace each with a `useHomepageContext()` selector or remove if dead. Each one returns 404 today.
3. **[High] Migrate `VisaSelectionModal`** (§5a) off legacy `v1/visa/sku/select` to `POST /v1/visa/sku/details` (list mode, no `SkuCode`). Removes mobile's last legacy GenX gateway dependency for the SKU surface.
4. **[Medium] Commercial context** (§3) — switch from `channelId=` query param to `domain=` query param where the profile has a domain. Aligns the resolution path with web.
5. **[Medium] PDP wiring** (§5b) — when mobile adds a PDP page, use `/v1/visa/pdp` directly. Don't reimplement fan-out.
6. **[Low] Per-SKU FE projection** (§4) — only if mobile adds visa-mode/processing chips on the homepage. Otherwise skip.
7. **[Low] Dev domain switcher** (§8) — quality-of-life only.

---

## Validation after migration

For each item completed:

1. `npx tsc --noEmit --pretty false` — must pass.
2. `npm test -- --runInBand __tests__/b2cConfig.test.ts __tests__/travellerContext.test.ts` — must pass.
3. Smoke through `./dev.sh` (workspace root) with the mobile app pointing at `http://localhost:5039`. Verify:
   - Homepage loads with exactly **one** `/v1/homepage` network call (check Flipper / `JSON` log of `b2cService.request`).
   - Nationality change triggers exactly one fresh `/v1/homepage` call.
   - `VisaSelectionModal` opens without a network call to `v1/visa/sku/select`; instead one call to `POST /v1/visa/sku/details`.
   - No retired-route 404s in the console.

---

## What does NOT need to change

- Auth/JWT flow (§6) — different by necessity, both work.
- Master endpoint usage (§2 ⚠️ row) — mobile's direct `/v1/master/*` calls are legitimate; web just happens not to need them because the homepage aggregate includes the same data.
- Caching posture (§7) — neither caches today; mobile's storage-poll is acceptable.
- The `b2cTypes.ts` type definitions — they already model the current contract correctly (verified 2026-05-18).
- The `useHomepage` hook itself — the architecture is right; only the consumers need migrating.

---

## Open questions for the mobile engineer

1. Is `HomepageProvider` actually mounted on the `DashBoard` tree today? If not, mounting it is step zero for §1.
2. Does the mobile app need visa-mode/processing chips on the homepage? If yes, §4 is in scope; if no, skip it.
3. Timeline for PDP migration (§5)? It's the largest single piece — affects the country detail screen + the visa selection modal at minimum.
4. Should we add a payload-size telemetry hook to compare actual `/v1/homepage` response bytes against web's, since mobile is on slower networks?
