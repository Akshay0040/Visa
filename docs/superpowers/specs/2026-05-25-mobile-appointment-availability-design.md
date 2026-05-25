# Mobile PDP Appointment Availability — Design

**Date:** 2026-05-25
**Repo:** `JETT-VISA-APP` (React Native)
**Branch:** `main-2`

## Goal

Port the web PDP "Appointment availability" experience (live in `JETT-VISA-WEB`
on the Germany / `musafir.com` PDP) to the mobile app, imitating the web
implementation. When the B2C PDP aggregate marks a destination as requiring an
appointment, the mobile PDP replaces the visa-info card with an appointment
surface: a list of appointment slot products, a per-slot city-selection bottom
sheet, and an "Other visa options" section.

## Non-goals (web doesn't do these either)

- Real booking / application submission. All Apply buttons are **no-ops**, matching
  web (`onApplyClick={() => undefined}`); booking has no owning service yet.
- Real multi-city persistence beyond in-session selection state.
- Rendering the data-only `cityButtonLabel` / `seeMoreLabel` fields.
- Any backend / `b2cService` / API change.

## Data contract — already wired

`getVisaPdp` already returns `RequiresAppointment` + `AppointmentAvailability`
(`PdpAppointmentAvailability` → `PdpAppointmentSlot[]` → `PdpAppointmentCity[]`,
plus `PdpOtherVisaOption[]`). Types already exist in
`src/services/b2cTypes.ts:434-511`. The screen already stores the full
`PdpAggregateResponse` as `pdpData`. **No service/type changes needed.**

## Gating (identical to web)

```
requiresAppointment = Boolean(pdpData.RequiresAppointment || pdpData.AppointmentAvailability)
```

Data-driven only. Germany under `musafir.com` shows it because the backend
(`PdpAppointmentAvailabilityBuilder`) has slot data for that entity+destination.
No client-side country/entity hardcoding.

## Components (new, in `src/components/countryscreen/`)

Mirror the web split 1:1 for parity + testability rather than collapsing into one
component.

| New file | Web source | Role |
|---|---|---|
| `AppointmentAvailabilityCard.tsx` | `appointment-availability-mobile.tsx` | Section card. Header (title + subtitle). If `slots.length === 0`: empty-state banner + fallback option card (2-col option picker when >1 fallback option) + no-op Apply. Else: list of `AppointmentSlotCard`. Then the "Slots change frequently…" disclaimer note. |
| `AppointmentSlotCard.tsx` | `appointment-slot-card.tsx` | Pressable row: title, price, "N locations · Earliest on" pill, date + location. Selected state styling. |
| `AppointmentCitySheet.tsx` | `appointment-availability-mobile-sheet.tsx` | `BottomSheet`: title "Select appointment for {slot title}", price-summary block (price, attribute detail line, Live-availability badge, "Earliest on {date}", validity badge), travelers pill, 2-col selectable cities grid, disclaimer, footer no-op Apply. |
| `OtherVisaOptionsSection.tsx` | `other-visa-options-section.tsx` | Section card: title + subtitle + cards (flag/initials, country name, availability label, relative "In N days" label, date, location, visa + eligibility). Tap → navigate to that destination's PDP. |

### Confirmed deviations from web (user decisions, 2026-05-25)

1. **Sticky footer = Figma, not web.** Web hides the bottom bar in appointment
   mode. Mobile keeps a sticky bar with the chatbot launcher + a **"Choose
   appointment city"** button that opens the city sheet for the active slot
   (in addition to tap-on-slot-card). Hidden when there are zero slots.
2. **Travelers pill = functional.** The sheet's "Calculate for multiple
   travelers?" pill (static text on web) opens the app's existing
   `MultipleTravelersCalculator` on mobile.

## Integration in `countryScreen.tsx` (only edited file)

- Compute `requiresAppointment` + read `appointment = pdpData?.AppointmentAvailability`.
- Where `VisaInfoCard` renders (~line 1085): render `AppointmentAvailabilityCard`
  instead when `requiresAppointment` (appointment **replaces** the visa card,
  web parity). `MultipleTravelersCalculator` stays mounted (drives the pill).
- Render `OtherVisaOptionsSection` after it when
  `appointment.OtherVisaOptions?.length > 0`.
- Sticky footer (~line 1198): `requiresAppointment ? <appointment sticky bar> :
  <StickyApplyNowBar>`.
- New screen state: `activeSlotId` (default = the `IsSelected` slot, else first),
  `selectedCityId`, `citySheetVisible`.
- `activeOption` = existing `selectedPdpOption`; fallback options =
  `pdpData.VisaGroups.flatMap(g => g.Options)`. `onSelectFallbackOption` →
  existing `applyPdpOption`.
- Other-visa-option tap builds a country object from
  `CountryCode2`/`CountryName` and navigates to `CountryScreen`, mirroring the
  existing `MoreDestinationsSection` / notification country-builder pattern,
  carrying nat/res.

## Adapter

Small `PdpVisaOption → label fields` mapper (reusing `src/utils/pdpDisplay`
formatters + `formatPdpAmount`) so the appointment components receive
web-equivalent `priceLabel` / `title` / `purposeLabel` / `stayDurationLabel` /
`validityLabel` / `entryTypeLabel` / `stayWindowLabel`. Per field, **slot data
wins, option is the fallback** (matches web `buildPriceLabel` / `buildDetailLine`).

## Presentation parity

- **Icons:** web lucide → `react-native-vector-icons` 1:1 (calendar-today,
  place/location-on, info-outline, check-circle / verified, radio-button-unchecked).
- **Colors:** map web hex to existing `AppColors` tokens; add a token only if a
  required hex is absent.
- **Currency:** follows the API (`SkuCurrencyCode` / `CurrencyCode`) via
  `formatPdpAmount` — AED for `musafir.com`, ₹ for IN. No hardcoding.
- **Tokens/styling:** `ScaleFont`, `Fonts.Poppins*`, section-card shape matching
  `WhatsInThePriceCard` / `VisaInfoCard`.

## Testing

Focused Jest specs (match existing `src/components/countryscreen` test style):
- `AppointmentAvailabilityCard`: renders slots; renders empty-state fallback when
  no slots; fires `onSelectSlot`.
- `AppointmentCitySheet`: renders price/detail/cities; city select fires
  `onSelectCity`; Apply is wired (no-op handler invoked).
- `OtherVisaOptionsSection`: renders cards; tap fires navigation; renders null
  when empty.
- Adapter: option→labels mapping + slot-wins-over-option fallback.

Keep `npx tsc --noEmit` clean and the existing 283-test Jest suite green. Lint is
already not clean repo-wide; only avoid adding new errors in touched files.

## Files

**New:** the 4 components above + an appointment sticky bar component + the
adapter util + their tests.
**Modified:** `src/screens/countryScreen.tsx` (gated rendering + state + nav).

## Commit junctions (local)

1. ✅ Web key-prop fix (`JETT-VISA-WEB`, `2b9ef15`).
2. This spec.
3. Presentational components + adapter (+ tests).
4. City sheet + other-visa-options + sticky bar (+ tests).
5. `countryScreen` integration; full tsc + Jest green.
