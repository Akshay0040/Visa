# B2C Mobile Visual Baseline

Last verified: 2026-05-20

Scope: `JETT-VISA-APP` only. Do not modify `JETT-VISA-WEB` for mobile fixes.

## Homepage Baseline

The current homepage state is intentional and must not regress:

- The large `Search. Visa. Go.` hero headline is removed.
- The B2C domain switcher can be visible in dev, but the production home layout should not depend on it.
- `Where can I travel easily?` shows all five controls in the first viewport:
  - `Visa free`
  - `On arrival`
  - `Sticker visa`
  - `E-Visa`
  - `More`
- The `More` tile opens the visa-type bottom sheet.
- `On arrival` maps to B2C visa mode code `VA`, not `VOA`.
- The home row should not hide `Visa free` just because the current `/v1/homepage` response has no `VF` destination rows.
- `All` is intentionally not shown in the home row or visa-type bottom sheet.

## Destination Data Rules

- Home destination search uses `selectAllDestinations(homepage)` from `/v1/homepage`.
- All-destinations / visa-mode pages use `selectAllDestinations(homepage)`.
- Do not repopulate destination search from `getCountrySelectorItems()` or the full country master list.
- Top destinations use `TopDestinationsByContinent` from `/v1/homepage`, not retired routes.
- No retired routes should be reintroduced:
  - `/v1/home/topdestination`
  - `/v1/destinations*`
  - `/v1/visa/countries/destinations`
  - `/v1/visa/sku/selectbymode`

## Verified Visual State

The last clean emulator proof was captured at:

```text
/tmp/jett-more-visible-2.png
```

That screenshot shows:

- All five `Where can I travel easily?` controls visible.
- `Top destinations` populated.
- No black/transparent app gap at the bottom in actual `adb screencap`; emulator window chrome can show the desktop behind rounded phone corners, but that is not app content.

## Required Checks Before Saying Done

Run:

```bash
npx tsc --noEmit --pretty false
```

For populated destination proof, local B2C API must be healthy:

```bash
curl http://127.0.0.1:5039/health
```

Expected:

```json
{"Status":"Healthy","Mongo":true}
```

If `Mongo:false`, destination-backed sections will be empty even when the app code is correct. Keep VPN connected for Atlas private endpoint access.

