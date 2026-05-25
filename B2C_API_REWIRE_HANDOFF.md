# JETT-VISA-APP — B2C API Rewire Handoff

**Audience:** another mobile engineer picking up B2C wiring on `JETT-VISA-APP`.
**Goal:** collapse the mobile's redundant `b2cService` calls onto the new single-aggregate `/v1/homepage` endpoint and apply the same SkuChannelPricing-only pricing pattern the web (`JETT-VISA-WEB`) already shipped on 2026-05-13.
**Branch:** `main-2`.
**Backend source of truth:** `JETT.VISA.B2C.Api` on `main-2`.
**Workspace doc:** `/Users/sahilmehra/Musafir-Visa/Visa-b2c/CLAUDE.md` — read the "Homepage Architecture" section first; it has the data-flow diagram.

---

## 2026-05-25 checkpoint

Local `main-2` now contains the following B2C mobile parity commits:

| Commit | Scope |
|---|---|
| `9f980f2` | Align mobile commercial defaults with web (`musafir.com` has blank nationality; `in.musafir.com` remains IN/IN). |
| `ad53578` | Reuse homepage countries for mobile homepage picker surfaces and remove avoidable duplicate country-list fetches. |
| `fb2ea21` | Update PDP contract types with web-parity fields and add `SkuId?: string` support while preserving list mode. |
| `db14d43` | Align PDP option rendering and selection with web-derived processing names, SKU selection, documents, FAQs, and terms. |
| `0ea0999` | Cap included/excluded price preview tiles to two and show "View full list" only when the active tab has more than two items. |
| `5461ea2` | Remove the inline FAQ "Ask anything" CTA, reduce FAQ spacing, and make sticky processing options horizontally scrollable. |

Known open UI follow-up:

- More destinations can still appear partially behind the sticky apply bar on small mobile viewports. The latest checkpoint added bottom scroll padding, but did not fully resolve the visual overlap. Treat this as still open.

Validation run after `5461ea2`:

- `npx tsc --noEmit --pretty false` passed.
- `npm test -- --runInBand` passed: 12 suites, 277 tests.
- Existing Jest warnings remain from unrelated `SafeAreaView` deprecation and `App.tsx` act warnings.

---

## 1. Why we're doing this

The web side just consolidated 18 separate B2C calls into a single `GET /v1/homepage` aggregate. Mobile is currently on the same fan-out pattern (12 calls today, more being added), and three of those endpoints are **legacy** — they predate the new active-SKU + SkuChannelPricing-gated discovery model.

This work has two outcomes:

1. **Fewer round-trips on app start** — one network call instead of ~7 for the home screen. Faster cold start, fewer points of failure, lower rate-limit pressure.
2. **Pricing correctness** — current mobile pricing reads from stale paths (`TopDestinations.StartingPrice` denormalized field, `/v1/visa/sku/selectbymode`). The web now sources card prices only from `SkuChannelPricing.SellingPrice.TotalAmount` after a strict ACTIVE-row gate. Mobile must match — otherwise app and web show different prices for the same SKU.

---

## 2. The redundancies (with file:line)

`src/services/b2cService.ts` currently exposes 12 callable functions. Three are **legacy** (replaced by the new aggregate / `/v1/destinations*` family on the BE):

| # | Function | Endpoint | Used by | Verdict |
|---|---|---|---|---|
| 1 | `getCountries` | `GET /v1/master/country` | `Navbar.tsx`, hooks | **Subsumed by `/v1/homepage`** (Countries section) |
| 2 | `searchCountries` | `GET /v1/master/country/search` | Country picker autocomplete | Keep — interactive, not part of initial paint |
| 3 | `getVisaModes` | `GET /v1/master/visamodes` | `VisaModeScreen.tsx` | **Subsumed by `/v1/homepage`** (VisaModes section) |
| 4 | `getVisaPurposes` | `GET /v1/master/visapurpose` | Application flow | Keep — independent surface |
| 5 | `getTopDestinations` | `GET /v1/home/topdestination` | `TopDestinations.tsx` | **LEGACY — remove.** Reads stale `TopDestinations.StartingPrice`. Web no longer uses it. |
| 6 | `getDestinationGrid` (`getDestinationGridItems`) | `GET /v1/visa/countries/destinations` | `NationalityWidget.tsx`, `NationalityFullView.tsx` | **LEGACY — remove.** Replaced by `/v1/destinations` (active-SKU sourced, SkuChannelPricing-gated, eligibility-aware). |
| 7 | `getDestinationsByVisaMode` | `GET /v1/visa/sku/selectbymode` | `VisaModeScreen.tsx` | **LEGACY — remove.** Same data is in `/v1/homepage` `VisaModes` + `Destinations`. |
| 8 | `getCountryDetails` | `GET /v1/visa/country/details` | `countryScreen.tsx:176` | Keep — per-country PDP, not homepage |
| 9 | `getDocuments` | `GET /v1/visa/documents` | PDP `DocumentsRequiredCard.tsx` | Keep |
| 10 | `getVisaSteps` | `GET /v1/visa/steps` | PDP | Keep |
| 11 | `getVisaList` | `POST /v1/visa/list` | `countryScreen.tsx` SKU list | Keep |
| 12 | `getSkuDetails` | `POST /v1/visa/sku/details` | `countryScreen.tsx:193`, `VisaSelectionModal.tsx:226` | Keep — SKU-specific eligibility + pricing |

**Net change:** remove 3 functions, replace 2 (`getCountries`, `getVisaModes`) with reads off the aggregate, add 1 (`getHomepage`).

The selectors that consume these (e.g. `getCountrySelectorItems`, `getDestinationGridItems`, `getTopDestinationItems`) are wrappers in the same file — see `src/services/b2cService.ts:357-573`. Audit each; they need to either disappear or read from the aggregate response.

---

## 3. Target state

### New `b2cService.ts` API surface

```ts
// One call per app session for home-screen data
export const getHomepage = (
  nationality: string,
  residency: string,
  language?: string,
  entityId?: string,
  channelId?: string,
): Promise<HomepageAggregateResponse>;

// Selectors / derivers (pure functions, not HTTP)
export const selectCountries = (h: HomepageAggregateResponse): CountryOption[];
export const selectTopDestinations = (h: HomepageAggregateResponse, continent: string): DestinationCard[];
export const selectVisaModeChips = (h: HomepageAggregateResponse): VisaModeChip[];
export const selectProcessingChips = (h: HomepageAggregateResponse): ProcessingChip[];

// Keep these as-is
export const searchCountries = ...;       // autocomplete on the country picker
export const getVisaPurposes = ...;       // application flow
export const getCountryDetails = ...;     // PDP
export const getDocuments = ...;          // PDP
export const getVisaSteps = ...;          // PDP
export const getVisaList = ...;           // SKU list per country
export const getSkuDetails = ...;         // SKU eligibility + pricing
```

### `/v1/homepage` response shape (from backend, PascalCase)

```ts
type HomepageAggregateResponse = {
  Countries: B2CCountry[];                                            // for country picker
  Destinations: DestinationDiscoveryResponse;                         // flat priced+eligible list
  DestinationsByContinent: Record<string, DestinationDiscoveryResponse>; // 7 continents
  TopDestinationsByContinent: Record<string, DestinationDiscoveryResponse>;
  VisaModes: DestinationVisaModesResponse;                            // chip counts (Sticker/E-Visa/NV)
  ProcessingTime: DestinationProcessingTimesResponse;                 // processing chips
  Warnings: string[];                                                 // partial-success tags; empty on happy path
};
```

`DestinationDiscoveryResponse.Destinations` is keyed by `IsoCode2`; each value has `Name`, `StartingPrice` (from `SkuChannelPricing.SellingPrice.TotalAmount`), `Image`, `VisaMode`, `VisaType`, `Skus[]`. Continents are exactly `["Asia", "Europe", "Africa", "North America", "South America", "Oceania", "Antarctica"]` — case-sensitive.

### Pricing rules (must match web)

- Price displayed on a card = `Destinations[ISO2].StartingPrice` (which is `SkuChannelPricing.SellingPrice.TotalAmount`, min across SKUs).
- A destination only appears in `Destinations` / `DestinationsByContinent` / `TopDestinationsByContinent` if it passes eligibility AND has an ACTIVE `SkuChannelPricing` row for the resolved `(ChannelId, EntityId)`. **Don't filter again on the mobile side — the BE did it.**
- If `Destinations` is missing an ISO2 the user expected, that's a data gap (no priced offer), not a UI bug. Render neutral "Unavailable" or hide — never display `₹0`.

### Required request context

- `Nationality` + `Residency` come from `src/utils/travellerContext.ts`. Keep the existing propagation through `CountryScreen` / `NationalityWidget`.
- `EntityId` + `ChannelId` come from B2C config. Currently `B2C_ENTITY_ID` and `B2C_CHANNEL_ID` constants in `b2cService.ts` (see lines 289-290, 302-303). Same values as the web local profile:
  - `B2C_ENTITY_ID = "6990c73b21583376d0c6e8d5"` (Musafir IN commercial entity, post 2026-05-13 alignment migration)
  - `B2C_CHANNEL_ID = "Musafir B2C"` — the BE's `ResolveChannelAsync` accepts either the human name or the `Channels._id` UUID
- `Language` — current `B2C_DEFAULT_LANGUAGE`, no change.

---

## 4. Step-by-step migration

Do these in order. Each step has its own commit so a partial rebase can land cleanly.

### Step 1 — Type defs

Add to `src/services/b2cTypes.ts`:

```ts
export type HomepageAggregateResponse = {
  Countries: B2CCountry[];
  Destinations: DestinationDiscoveryResponse;
  DestinationsByContinent: Record<string, DestinationDiscoveryResponse>;
  TopDestinationsByContinent: Record<string, DestinationDiscoveryResponse>;
  VisaModes: DestinationVisaModesResponse;
  ProcessingTime: DestinationProcessingTimesResponse;
  Warnings: string[];
};

export type DestinationDiscoveryResponse = {
  Destinations: Record<string, DestinationSummary>;
  ProcessingTime: ProcessingTimeOption[];
};

export type DestinationSummary = {
  IsoCode2?: string;
  Name?: string;
  ContinentCode?: string;
  VisaMode?: string;
  VisaType?: string;
  Image?: string;
  Images?: Array<{ Filename?: string }>;
  StartingPrice: number;
  Price: number;
  GetVisaDays?: number;
  Time?: string;
  Unit?: string;
  Skus?: DestinationSkuSummary[];
};
```

The web side's `B2CDestinationDiscoveryResponse` / `B2CDestinationSummary` in `JETT-VISA-WEB/src/lib/b2c/homepage.ts:44-85` is the canonical shape to copy.

### Step 2 — Add `getHomepage` to `b2cService.ts`

After the `request` helper, before the legacy `getCountries`/`getTopDestinations` block:

```ts
export const getHomepage = (
  nationality: string,
  residency: string,
  language = B2C_DEFAULT_LANGUAGE,
  entityId = B2C_ENTITY_ID,
  channelId = B2C_CHANNEL_ID,
) => {
  const params = [
    `nat=${encodeURIComponent(nationality)}`,
    `res=${encodeURIComponent(residency)}`,
    `language=${encodeURIComponent(language)}`,
    entityId ? `entityId=${encodeURIComponent(entityId)}` : '',
    channelId ? `channelId=${encodeURIComponent(channelId)}` : '',
  ].filter(Boolean).join('&');
  return request<HomepageAggregateResponse>(`/v1/homepage?${params}`);
};
```

### Step 3 — Build a homepage data hook

`src/hooks/useHomepage.ts` (new):

```ts
export function useHomepage() {
  const { nationalityCode, residencyCode, language } = useTravellerContext();
  const [data, setData] = useState<HomepageAggregateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getHomepage(nationalityCode, residencyCode, language)
      .then(d => { if (!cancelled) { setData(d); setError(null); } })
      .catch(e => { if (!cancelled) setError(e); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [nationalityCode, residencyCode, language]);

  return { data, loading, error };
}
```

Plus selectors:

```ts
export const selectCountries = (h: HomepageAggregateResponse | null) =>
  normalizeCountries(h?.Countries ?? [], 'en-US');

export const selectTopDestinations = (h: HomepageAggregateResponse | null, continent: string) =>
  Object.values(h?.TopDestinationsByContinent?.[continent]?.Destinations ?? {});

export const selectVisaModeChips = (h: HomepageAggregateResponse | null) =>
  h?.VisaModes?.VisaModesApplicable ?? [];

export const selectProcessingChips = (h: HomepageAggregateResponse | null) =>
  h?.ProcessingTime?.ProcessingTime ?? [];
```

### Step 4 — Migrate consumers (in dependency order)

**4a. `src/components/homescreen/TopDestinations.tsx`** (432 LOC)
- Drop `import { getTopDestinationItems }` (line 23).
- Replace the local `useEffect` fetch with `const { data } = useHomepage()`.
- Source destinations from `selectTopDestinations(data, selectedContinent)`.
- Remove any local `StartingPrice` fallback to `TopDestinations.StartingPrice`. The BE already returns the SkuChannelPricing-derived price as `StartingPrice`.

**4b. `src/screens/VisaModeScreen.tsx`** (341 LOC)
- Drop `getVisaModes` + `getDestinationsByVisaMode` imports (line 30 area).
- Use `selectVisaModeChips(data)` for the chip row.
- Filter `data?.Destinations?.Destinations` by `visaModeCodes.includes(selectedMode)` to derive the visible destination list. Don't make a separate API call for it.

**4c. `src/components/homescreen/NationalityWidget.tsx` + `NationalityFullView.tsx`**
- Drop `getDestinationGridItems` (lines 22, 84, 216, 42 respectively).
- Read from `selectTopDestinations` or `data?.DestinationsByContinent?.[continent]?.Destinations`.

**4d. `src/components/homescreen/Navbar.tsx`**
- `getCountrySelectorItems` (line 22) currently calls `getCountries`. Either refactor it to read from `data?.Countries`, or keep `searchCountries` (the autocomplete-targeted endpoint) for the typeahead and use the aggregate's `Countries` only for the initial render.

**4e. `src/screens/DashBoard.tsx`**
- This is the parent that mounts `TopDestinations`, `NationalityWidget`, etc. Make sure `useHomepage()` is hoisted here (or in a context provider) so the children share one fetch, not one per child. If you don't hoist, you'll get 4 separate `/v1/homepage` calls per app start.

**4f. Mobile-only screens that still need granular data** (`countryScreen.tsx`, `VisaSelectionModal.tsx`)
- No change — these consume `getCountryDetails`, `getVisaList`, `getSkuDetails`. They're per-country PDP / per-SKU detail, not part of the homepage aggregate.

### Step 5 — Delete the legacy code

After all consumers are migrated and tests pass:

```ts
// Remove from src/services/b2cService.ts:
// - getTopDestinations
// - getDestinationGrid + getDestinationGridItems wrapper
// - getDestinationsByVisaMode
// - getTopDestinationItems wrapper (if any)
// - Optionally: getVisaModes + getCountries (keep if other surfaces still need them)
```

Also delete the corresponding type entries from `b2cTypes.ts` and any unused selector wrappers in the 357-573 range.

### Step 6 — Token + cache cleanup

The mobile app stores B2C JWT tokens in AsyncStorage (`b2c.jwt.tokens.v1`). The aggregate endpoint uses the same `B2C_Standard_Policy` rate limiter on the BE (sliding window, 120/min per `(clientId, IP)`), so the existing token-refresh logic in `b2cService.ts:90-185` continues to apply.

One thing to know: the BE rate limit is now `(clientId, IP)`-partitioned. If you're testing with multiple users on the same network, they'll share a partition unless the BE has forwarded-headers middleware wired to extract real IPs. This is a backend concern, not mobile — but flag it if you see unexpected 429s during multi-device testing.

---

## 5. Verification

After each step:

```sh
cd JETT-VISA-APP
npx tsc --noEmit --pretty false   # must stay clean
npm test -- --runInBand           # 281/281 baseline; new tests should be additive
```

Before opening the PR:

```sh
npm test -- --runInBand __tests__/b2cConfig.test.ts __tests__/travellerContext.test.ts
python3 scripts/app_store_validation.py --verbose
```

Run the app and walk through:

1. Cold launch → home screen → confirm only **one** `/v1/homepage` call fires (use Charles/Proxyman or React Native debugger Network panel). If you see 7+ calls, you didn't hoist the hook.
2. Home → tap "Sticker visa" chip → cards filter to SV destinations. Chip count = visible card count.
3. Home → search "Germany" in the country picker → autocomplete via `searchCountries` (separate endpoint, fine).
4. Home → tap a destination card → `CountryScreen` opens with `getCountryDetails` + `getVisaList` calls fired. Per-traveller eligibility (nat=IN, res=IN) must populate.
5. PDP → tap a SKU → `getSkuDetails` fires with both `Nationality` and `Residency` in the body.
6. Notification deep-link → tap a country notification → must still preserve `nationalityCode`/`residencyCode` through `buildCountryFromNotificationData`. See `src/notification/notificationService.ts` and `src/utils/travellerContext.ts`.

**Pricing sanity check** — open the app with `nat=IN, res=IN, channel="Musafir B2C", entity=6990c73b21583376d0c6e8d5`. Expected destinations on the home grid (per current QA data):

| ISO2 | Name | Card price |
|---|---|---|
| DE | Germany | ₹800 |
| ES | Spain | ₹1,300 |

`destinationMap` (the flat eligible list) should additionally include AD, AQ, AR, BW (each with their own SkuChannelPricing-derived prices). If you see different prices, something is wrong with the channel/entity wiring — check `src/services/b2cService.ts:289-308` for the values being sent.

---

## 6. Things NOT to do

These are landmines documented across `JETT-VISA-APP/CLAUDE.md` and live in the current codebase. Don't trip them.

- **Don't bring back `TopDestinations.StartingPrice` as a price source.** The migration on 2026-05-13 made that field metadata-only. The BE no longer returns it as a card price.
- **Don't gate SKU card rendering on a truthy price.** When channel pricing is missing, render a neutral "Unavailable" state. Never display `₹0`.
- **Don't send `SkuCode` to `/v1/visa/sku/details` when building the change-visa option matrix.** That narrows the response to one SKU and hides other options. See the comment in `JETT-VISA-APP/CLAUDE.md` "Important" section.
- **Don't move discovery calls to `ApiService.ts` (the legacy OAuth1 gateway).** New B2C calls go through `b2cService.ts` only.
- **Don't hardcode `EntityId` / `ChannelId` in route params or component-level state.** They live in `b2cService.ts` config; if you need them elsewhere, read from there.
- **Don't break traveller context propagation.** `nationalityCode` + `residencyCode` flow through `CountryScreen` route params + `useTravellerContext` hook. Notification taps go through `buildCountryFromNotificationData`. Any new screen that fetches per-country data must pass both codes.
- **Don't ignore the `Warnings` field on the aggregate response.** If non-empty, surface a soft "Some content is currently unavailable" banner. Don't render the whole homepage as broken when one sub-section fails — the BE has partial-success isolation, but only if you read the warnings.
- **Don't commit real `B2C_CLIENT_SECRET` or a dirty `app.json`.** Use `npm run b2c:local` / `npm run b2c:qa` selectors. Reset with `npm run b2c:clear`.
- **Don't change the `ARCHIEVED` typo anywhere.** It's intentional across the platform.

---

## 7. Open questions / things to ask before starting

These don't have clean answers in code yet. Decide upfront so you don't waste time later.

1. **Caching strategy on mobile.** Web has FE cache disabled (TTL=0), and backend customer-facing reads currently bypass `HybridCache`; the admin invalidation endpoint is retained for future opt-in caching once write-side invalidation is wired. Mobile currently has no FE cache layer. Do you want a short in-memory cache on the homepage response (e.g. valid until traveller context changes, or 60s, whichever first)? Decision affects how aggressively the FE retries / refetches on screen focus.
2. **Stale-while-revalidate on screen focus.** Should `useHomepage` refetch when the user backgrounds → foregrounds the app? Or only on cold start? Typical answer: refetch if it's been >5 min. Confirm with product.
3. **Offline mode.** Mobile gets disconnected more than web. Current mobile has connectivity switching in `App.tsx`. Should `useHomepage` cache the last successful response in AsyncStorage so the home screen renders stale-but-not-empty offline? If yes, add it explicitly — don't rely on accidental persistence.
4. **`Warnings` UI.** Web shows a soft banner. Mobile UI for this isn't designed yet. Probably a `Toast` with auto-dismiss + a small "•" indicator on the homepage header? Pair with design.
5. **Continent selector.** Current `TopDestinations.tsx` has a continent picker. The new `DestinationsByContinent` already returns 7 continents pre-keyed — confirm the UX wants all 7 surfaced or whether some hide when empty (e.g. "Antarctica" has zero destinations 99% of the time).

---

## 8. Reference files

Read these in order to orient:

1. **`/Users/sahilmehra/Musafir-Visa/Visa-b2c/CLAUDE.md`** — workspace doc with the data-flow diagram and entity-alignment migration notes.
2. **`JETT.VISA.B2C.Api/CLAUDE.md`** — backend contract. "Pricing + Availability Architecture" + "Cache Invalidation" sections are the most relevant.
3. **`JETT.VISA.B2C.Api/src/Application/Handlers/Home/GetHomepageQueryHandler.cs`** — the aggregate handler. Read this to know what shape comes back.
4. **`JETT.VISA.B2C.Api/src/Application/Handlers/Visa/GetDestinationsQueryHandler.cs`** — has `ResolveChannelAsync`, `LoadChannelPricingAsync`. If something doesn't make sense about how channel/entity flows, read this.
5. **`JETT-VISA-WEB/src/lib/b2c/homepage.ts`** — the web's equivalent of this rewire, already shipped. Same types and normalization functions. Copy patterns liberally.
6. **`JETT-VISA-WEB/src/components/homepage-discovery.tsx`** — the web's homepage component. Has `selectedVisaMode` state, "All" chip behavior, dropdown labeling. Mobile UX is different but the data wiring patterns transfer.
7. **`JETT-VISA-APP/src/services/b2cService.ts`** — the current mobile service. Lines 145-185 (`request` helper), 287-308 (POST handlers with EntityId/ChannelId), 357-573 (selectors). This is the file you're rewriting.

---

## 9. Out of scope (don't touch)

- `ApiService.ts` legacy gateway — non-B2C / future-owned flows.
- Application/payment/callback flows — mock-driven, not Week 2 B2C scope.
- `/v1/home/offers`, company highlights, FAQ CMS, travel-date ranking, comparison filters — still mock on the BE.
- Lint cleanup — repo has ~278 lint problems on entry. Don't bundle lint cleanup with API rewire; that's a separate sweep.
- iOS native build settings, Android Gradle changes, Firebase config — none of this rewire requires native changes.

---

## 10. Definition of done

- [ ] `getHomepage` lives in `b2cService.ts` and is the only homepage data fetch.
- [ ] One `/v1/homepage` call per app cold start (verified via network panel).
- [ ] `getTopDestinations`, `getDestinationGrid`/`getDestinationGridItems`, `getDestinationsByVisaMode` deleted from `b2cService.ts` and `b2cTypes.ts`.
- [ ] All consumers (`TopDestinations`, `VisaModeScreen`, `NationalityWidget`, `NationalityFullView`, `Navbar`, `DashBoard`) read from the aggregate.
- [ ] `Warnings` field surfaced via a soft UI hint.
- [ ] `npx tsc --noEmit --pretty false` clean.
- [ ] `npm test -- --runInBand` ≥281/281 passing (existing baseline + any new tests).
- [ ] Manual smoke: app → home → DE/ES cards render with correct prices (₹800 / ₹1,300 against current QA data).
- [ ] PDP flows (`countryScreen` + `VisaSelectionModal`) unaffected.

Open a PR against `b2c-week2-mobile-ready` (or branch from it) with the above checklist in the description.

---

## 11. Local testing config (mirror of the web's local profile)

Use the same commercial context and B2C client the web uses for local smoke. The mobile profile shape is `config/b2c/local.json` (JSON), not env files like the web.

### Step A — create the profile

```sh
cd JETT-VISA-APP
cp config/b2c/local.json.example config/b2c/local.json
```

Fill `config/b2c/local.json`:

```json
{
  "baseUrl": "http://localhost:5039/api",
  "clientId": "shiftora-dev",
  "clientSecret": "<local-client-secret>",
  "entityId": "6990c73b21583376d0c6e8d5",
  "channelId": "Musafir B2C",
  "defaultNationality": "IN",
  "defaultResidency": "IN",
  "language": "en-US"
}
```

> If your local `local.json.example` only has the original 3 keys (`baseUrl`, `clientId`, `clientSecret`), the extra fields (`entityId`, `channelId`, `defaultNationality`, `defaultResidency`, `language`) need a small `b2cConfig.ts` extension to read them through `globalThis.__B2C_APP_CONFIG__`. Until that lands, hardcode them in `src/services/b2cService.ts` constants (`B2C_ENTITY_ID`, `B2C_CHANNEL_ID`, `B2C_DEFAULT_NATIONALITY`, `B2C_DEFAULT_RESIDENCY`, `B2C_DEFAULT_LANGUAGE` — same lines that already exist).

### Step B — apply and reset

```sh
npm run b2c:local            # writes the chosen profile into app.json.b2c
npx react-native start --reset-cache
```

After changing the profile, uninstall/reinstall the app (or clear AsyncStorage) so a stale `b2c.jwt.tokens.v1` doesn't fight the new credentials. Reset to a blank state with `npm run b2c:clear`.

### Step C — pick the right `baseUrl` for your runtime

| Runtime | `baseUrl` value |
|---|---|
| iOS simulator → API on the same Mac | `http://localhost:5039/api` |
| Android emulator → API on the same Mac | `http://10.0.2.2:5039/api` |
| Physical device → API on Mac, same Wi-Fi | `http://<your-mac-lan-ip>:5039/api` (e.g. `http://192.168.1.42:5039/api`) |
| Physical device → QA backend | the QA hostname from `config/b2c/qa.json` (use `npm run b2c:qa`) |

The backend is started from the workspace root with `./dev.sh` (binds the API to `http://localhost:5039`) or from the API repo with `dotnet run --project JETT.VISA.B2C.Api`.

### Step D — what each value means

| Key | Value | Why this one |
|---|---|---|
| `entityId` | `6990c73b21583376d0c6e8d5` | The real Musafir IN commercial entity. Post the 2026-05-13 alignment migration, `TopDestinations.EntityIds`, `SkuPricing.EntityId`, and `SkuChannelPricing.EntityId` all reference this entity. Using anything else (especially the historical orphan `690d9de767ed2fd1dad34243`) will get you zero priced destinations. |
| `channelId` | `Musafir B2C` | Human-readable `Channels.ChannelName`. The BE's `ResolveChannelAsync` accepts either this or the `Channels._id` UUID `98841e27b1d444b2b489b11b98e04c5c` — both resolve to the same channel. The resolved `ChannelName` is what gets fed into rule-eligibility (`VisaModeRules.Channels[]`, etc.). |
| `clientId` / `clientSecret` | `shiftora-dev` / (32-byte secret) | The dev client the web uses against the local API. Mints a 15-min JWT via `/v1/auth/token`; refresh via `/v1/auth/refresh`. The same credentials work for both web and mobile against the same API. |
| `defaultNationality` / `defaultResidency` | `IN` / `IN` | Indian traveller against Indian residency — matches the QA data that has pricing populated. Switching either will change the eligible destination set; that's the point of the eligibility filter. |
| `language` | `en-US` | All B2C `Contents` dictionaries have an `en-US` entry. `ar-AE` exists in some collections but isn't guaranteed coverage. |

### Step E — what "local" actually means here

**The local BE (`http://localhost:5039`) reads from QA Atlas, not a local Mongo.**

Since the 2026-05-09 Hetzner → Atlas switch, the local API process points at the shared QA cluster (`jett-sandbox-pri.rlmti6.mongodb.net`, DB `JETT_QA_Visa`). So:

- You don't need a local Mongo; just `./dev.sh` at the workspace root starts the API against QA Atlas.
- The destinations, prices, eligibility rules, and SKU data you see locally are exactly what's in QA — same data the web is running against today.
- The 2026-05-13 entity-alignment migrations (Musafir IN entity backfill on `TopDestinations`/`SkuPricing`, AD/AQ/AR `SkuChannelPricing` rows, orphan-entity cleanup) are already applied to that Atlas DB. Don't re-run them.
- Wire-format and pricing behavior between "mobile against local BE" and "mobile against deployed BE" are identical — the only diffs are network hops, forwarded-headers config, and JWT secret source. Data layer is the same.

### Step F — sanity check end-to-end

Once the profile is applied and the app is launched against `http://localhost:5039/api`:

1. Watch Metro logs / network panel for one `POST /v1/auth/token` followed by one `GET /v1/homepage?nat=IN&res=IN&...`.
2. The homepage cards should match the web (DE ₹800, ES ₹1,300; flat list also has AD/AQ/AR/BW with their own prices).
3. If you see `B2C API is not configured` or 401s, the profile didn't inject — re-run `npm run b2c:local` and restart Metro with `--reset-cache`.
4. If destinations come back empty, you're either pointed at the wrong `entityId` (likely the orphan) or the BE isn't running. Check with `curl http://localhost:5039/health`.

> **Don't commit `config/b2c/local.json` or a dirty `app.json` with the real `clientSecret`.** The example file is gitignored sibling-wise; the real profile file is in `.gitignore`. `app.json` is tracked, so always `npm run b2c:clear` before committing.

---

## Contacts

- Backend changes / `/v1/homepage` contract: see commits on `JETT.VISA.B2C.Api` `main-2` after 2026-05-13.
- Web reference implementation: `JETT-VISA-WEB` `b2c-week2-web-env-profiles`, commit `abb54dc`.
- Workspace-level architecture: `/Users/sahilmehra/Musafir-Visa/Visa-b2c/CLAUDE.md`.
