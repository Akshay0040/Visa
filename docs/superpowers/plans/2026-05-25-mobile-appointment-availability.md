# Mobile PDP Appointment Availability — Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans (inline) to implement task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Port the web PDP "Appointment availability" surface to the React Native app, imitating the web implementation, with a sticky "Choose appointment city" bar (Figma) and a functional travelers pill (mobile).

**Architecture:** Pure presentational RN components under `src/components/countryscreen/` driven by data the screen already fetches (`pdpData.AppointmentAvailability`). A small adapter (`src/utils/appointmentView.ts`) maps `PdpVisaOption` → web-equivalent label fields using existing `pdpDisplay` formatters. `countryScreen.tsx` gates appointment-vs-visa rendering. No backend/service/type changes.

**Tech Stack:** React Native 0.81, TypeScript, `@testing-library/react-native` + Jest, `react-native-vector-icons`, existing `AppColors`/`Fonts`/`ScaleFont` tokens, shared `BottomSheet`.

**Branch:** `main-2`. **Validation:** `npx tsc --noEmit --pretty false`; `npm test -- --runInBand`.

---

## Color token map (web hex → AppColors)

`#00366B`→`blue_003` · `#0087FA`→`blue_001` · primary button→`blue_015` (#0080FF, mobile convention) · `#07A654`→`green_002` · `#D536F6`→`purple_001` · `#F2F2F8`→`blue_007` · `#E6F2FF`→`blue_002` · `#54595E`→`black_011` · `#EAEAEB`→`black_003` · `#F9FAFB`→`white_047` · `#F7F7F8`→`white_007`. No new tokens required.

## Icon map (lucide → vector-icons MaterialIcons)

`CalendarDays`/`CalendarClock`→`event` · `MapPin`→`place` · `Info`→`info-outline` · `BadgeCheck`/`CheckCircle2`→`check-circle` · `Circle`→`radio-button-unchecked`. Import `MaterialIcons from 'react-native-vector-icons/MaterialIcons'` (already used by `BottomSheet`).

---

### Task 1: Appointment view adapter

**Files:**
- Create: `src/utils/appointmentView.ts`
- Test: `__tests__/appointmentView.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// __tests__/appointmentView.test.ts
import {
  formatVisaAmount,
  toAppointmentOptionView,
  resolveSlotPriceLabel,
  resolveSlotDetailLine,
} from '../src/utils/appointmentView';
import type { PdpVisaOption, PdpAppointmentSlot } from '../src/services/b2cTypes';

describe('appointmentView', () => {
  const option: PdpVisaOption = {
    SkuId: 'sku1', SkuCode: 'TS', Title: 'Tourist Sticker visa',
    Price: 450, CurrencyCode: 'AED', PurposeLabel: 'Tourist', PurposeCode: 'TO',
    VisaModeLabel: 'Sticker visa', VisaModeCode: 'SV',
    StayDurationLabel: '30-day stay', EntryTypeLabel: 'Multiple entry',
    StayWindowLabel: '', ValidityLabel: '180 days',
  };

  it('formats amounts by currency', () => {
    expect(formatVisaAmount(450, 'AED')).toBe('AED 450');
    expect(formatVisaAmount(2100, 'INR')).toBe('₹2100');
    expect(formatVisaAmount(0, 'INR')).toBeUndefined();
  });

  it('maps an option to a view', () => {
    const view = toAppointmentOptionView(option)!;
    expect(view.priceLabel).toBe('AED 450');
    expect(view.purposeTitle).toBe('Tourist visa');
    expect(view.validityText).toBe('Validity: 180 days');
    expect(view.detailLine).toContain('30-day stay');
  });

  it('prefers slot fields over the option (slot wins)', () => {
    const slot: PdpAppointmentSlot = {
      Id: 's1', Title: 'Business only', DateLabel: '10 Mar 2026',
      SkuPrice: 600, SkuCurrencyCode: 'AED', SkuStayDurationLabel: '90-day stay',
    };
    const view = toAppointmentOptionView(option);
    expect(resolveSlotPriceLabel(slot, view)).toBe('AED 600');
    expect(resolveSlotDetailLine(slot, view)).toContain('90-day stay');
  });

  it('falls back to the option when slot fields are empty', () => {
    const slot: PdpAppointmentSlot = { Id: 's2', Title: 'X', DateLabel: 'd' };
    const view = toAppointmentOptionView(option);
    expect(resolveSlotPriceLabel(slot, view)).toBe('AED 450');
  });
});
```

- [ ] **Step 2: Run it, verify it fails** — `npm test -- --runInBand appointmentView` → FAIL (module not found).

- [ ] **Step 3: Implement**

```ts
// src/utils/appointmentView.ts
import type { PdpAppointmentSlot, PdpVisaOption } from '../services/b2cTypes';
import {
  buildVisaTitle,
  formatEntryTypeLabel,
  formatPurposeLabel,
  formatStayDurationLabel,
  formatStayWindowLabel,
  formatValidityValue,
} from './pdpDisplay';

export const formatVisaAmount = (
  amount?: number,
  currencyCode = 'INR',
): string | undefined => {
  if (!amount || amount <= 0) return undefined;
  return currencyCode === 'INR' ? `₹${amount}` : `${currencyCode} ${amount}`;
};

export interface AppointmentOptionView {
  skuId?: string;
  skuCode?: string;
  title: string;
  purposeTitle: string;
  priceLabel: string;
  stayDurationLabel: string;
  entryTypeLabel: string;
  stayWindowLabel: string;
  detailLine: string;
  validityText?: string;
}

const joinDot = (parts: Array<string | undefined>) =>
  parts.filter(Boolean).join(' · ');

export const toAppointmentOptionView = (
  option?: PdpVisaOption | null,
): AppointmentOptionView | undefined => {
  if (!option) return undefined;
  const title = buildVisaTitle(option);
  const purpose = formatPurposeLabel(option.PurposeLabel, option.PurposeCode);
  const stayDurationLabel = formatStayDurationLabel(
    option.StayDurationLabel,
    option.StayDurationCode,
  );
  const entryTypeLabel = formatEntryTypeLabel(
    option.EntryTypeLabel,
    option.EntryTypeCode,
  );
  const stayWindowLabel = formatStayWindowLabel(
    option.StayWindowLabel,
    option.StayWindowCode,
  );
  const validity = formatValidityValue(option.ValidityLabel, option.ValidityCode);
  return {
    skuId: option.SkuId,
    skuCode: option.SkuCode,
    title,
    purposeTitle: purpose ? `${purpose} visa` : title,
    priceLabel:
      formatVisaAmount(option.Price, option.CurrencyCode) || 'Price unavailable',
    stayDurationLabel,
    entryTypeLabel,
    stayWindowLabel,
    detailLine: joinDot([title, stayDurationLabel, entryTypeLabel, stayWindowLabel]),
    validityText: validity ? `Validity: ${validity}` : undefined,
  };
};

export const resolveSlotPriceLabel = (
  slot?: PdpAppointmentSlot,
  option?: AppointmentOptionView,
) =>
  slot?.SkuPriceLabel ||
  formatVisaAmount(slot?.SkuPrice, slot?.SkuCurrencyCode) ||
  slot?.PriceLabel ||
  option?.priceLabel ||
  'Price unavailable';

export const resolveSlotDetailLine = (
  slot?: PdpAppointmentSlot,
  option?: AppointmentOptionView,
) =>
  joinDot([
    slot?.SkuTitle || option?.title || slot?.Title,
    slot?.SkuStayDurationLabel || option?.stayDurationLabel,
    slot?.SkuEntryTypeLabel || option?.entryTypeLabel,
    slot?.SkuStayWindowLabel || option?.stayWindowLabel,
  ]) || option?.detailLine || '';

export const resolveSlotValidityText = (
  slot?: PdpAppointmentSlot,
  option?: AppointmentOptionView,
) => {
  const v = (slot?.SkuValidityLabel || '').trim();
  if (v) return /validity/i.test(v) ? v : `Validity: ${v}`;
  return option?.validityText;
};
```

- [ ] **Step 4: Run it, verify it passes.**
- [ ] **Step 5: Commit** (deferred to Task 2 junction — see commit junctions).

---

### Task 2: Slot card + availability card

**Files:**
- Create: `src/components/countryscreen/AppointmentSlotCard.tsx`
- Create: `src/components/countryscreen/AppointmentAvailabilityCard.tsx`
- Test: `__tests__/AppointmentAvailabilityCard.test.tsx`

**`AppointmentSlotCard`** (port of `appointment-slot-card.tsx`). Props:
`{ slot: PdpAppointmentSlot; optionView?: AppointmentOptionView; selected?: boolean; onPress: () => void }`.
`TouchableOpacity` card (radius 16, border 2 → `purple_001` when selected else `blue_007`). Left column: `slot.Title` (12/medium/`blue_003`) + `resolveSlotPriceLabel(slot, optionView)` (18/semibold/`blue_003`). Right column: availability pill `[slot.AvailabilityLabel, slot.SubtitleLabel || 'Earliest on'].filter(Boolean).join(' · ')` (bg `blue_002`, left-rounded) + a row of `event` icon + `slot.DateLabel` and (if `slot.LocationLabel`) `place` icon + location (both `blue_001`).

**`AppointmentAvailabilityCard`** (port of `appointment-availability-mobile.tsx`). Props:
`{ availability: PdpAppointmentAvailability; activeOption?: PdpVisaOption; fallbackOptions?: PdpVisaOption[]; activeSlotId?: string; onSelectSlot: (slot: PdpAppointmentSlot) => void; onSelectFallbackOption?: (option: PdpVisaOption) => void; onApply?: () => void }`.
- Section wrapper matching `WhatsInThePriceCard.styles.section` + `card`.
- Header: `availability.Title || 'Appointment availability'` + `availability.Subtitle || 'Choose an appointment slot before you continue.'`.
- `const slots = availability.Slots || []`. If empty → empty-state: `event`-icon banner (`availability.EmptyStateLabel || 'Appointments are currently limited'` + sub copy "No active VFS slots…"), then a fallback option card built from `toAppointmentOptionView(activeOption)`: purposeTitle, optional 2-col option picker when `fallbackOptions.length > 1` (each shows `toAppointmentOptionView(o).purposeTitle` + priceLabel; selected border `purple_001`; `onPress` → `onSelectFallbackOption(o)`), a price block (priceLabel, detailLine, dashed divider, `event` icon + "We will book when slots open" in `green_002`, validityText badge), and a no-op `onApply` button "Apply now with {priceLabel}".
- Else → map slots to `AppointmentSlotCard` (selected = `slot.Id === activeSlotId`), `onPress` → `onSelectSlot(slot)`.
- Footer disclaimer row: `info-outline` + "Slots change frequently. Applying earlier increases the chance of securing an earlier appointment. Final confirmation comes within 24 hours." (bg `black_003`).

- [ ] **Step 1: failing test**

```tsx
// __tests__/AppointmentAvailabilityCard.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import AppointmentAvailabilityCard from '../src/components/countryscreen/AppointmentAvailabilityCard';
import type { PdpAppointmentAvailability } from '../src/services/b2cTypes';

const withSlots: PdpAppointmentAvailability = {
  Title: 'Appointment availability',
  Slots: [
    { Id: 's1', Title: 'Business only', DateLabel: '10 Mar 2026', AvailabilityLabel: '4 locations', SkuPrice: 2100, SkuCurrencyCode: 'INR' },
    { Id: 's2', Title: 'Short stay', DateLabel: '10 Mar 2026', SkuPrice: 2100, SkuCurrencyCode: 'INR' },
  ],
};

describe('AppointmentAvailabilityCard', () => {
  it('renders slots and fires onSelectSlot', () => {
    const onSelectSlot = jest.fn();
    const { getByText } = render(
      <AppointmentAvailabilityCard availability={withSlots} onSelectSlot={onSelectSlot} />,
    );
    expect(getByText('Business only')).toBeTruthy();
    fireEvent.press(getByText('Short stay'));
    expect(onSelectSlot).toHaveBeenCalledWith(expect.objectContaining({ Id: 's2' }));
  });

  it('renders the empty state when there are no slots', () => {
    const { getByText } = render(
      <AppointmentAvailabilityCard
        availability={{ Slots: [], EmptyStateLabel: 'Appointments are currently limited' }}
        activeOption={{ SkuId: 'a', Title: 'Tourist visa', Price: 2100, CurrencyCode: 'INR', PurposeLabel: 'Tourist' }}
        onSelectSlot={jest.fn()}
      />,
    );
    expect(getByText('Appointments are currently limited')).toBeTruthy();
  });
});
```

- [ ] **Step 2: run, verify fail.**
- [ ] **Step 3: implement both components** (per specs above; styles ported from web mobile component + mobile tokens).
- [ ] **Step 4: run, verify pass.** Also `npx tsc --noEmit --pretty false`.
- [ ] **Step 5: Commit** — junction #3.

```bash
git add src/utils/appointmentView.ts __tests__/appointmentView.test.ts \
  src/components/countryscreen/AppointmentSlotCard.tsx \
  src/components/countryscreen/AppointmentAvailabilityCard.tsx \
  __tests__/AppointmentAvailabilityCard.test.tsx
git commit -m "feat(pdp): appointment availability card + slot card + view adapter"
```

---

### Task 3: City-selection bottom sheet

**Files:**
- Create: `src/components/countryscreen/AppointmentCitySheet.tsx`
- Test: `__tests__/AppointmentCitySheet.test.tsx`

Port of `appointment-availability-mobile-sheet.tsx` using shared `BottomSheet`. Props:
`{ visible: boolean; onClose: () => void; slot?: PdpAppointmentSlot; optionView?: AppointmentOptionView; selectedCityId?: string; onSelectCity?: (slotId: string, cityId: string) => void; onApply?: () => void; onCalculateTravelers?: () => void }`.
- `BottomSheet` `title = "Select appointment for {slot?.Title || optionView?.purposeTitle || 'appointment'}"`, `maxHeight` ≈ 92% screen, inner `ScrollView`.
- Price summary block (`blue_002`-tint bg): `resolveSlotPriceLabel`, `resolveSlotDetailLine`, "Live availability" badge, dashed divider, `check-circle` + "Earliest on {selectedCity?.DateLabel || slot?.DateLabel || 'Live availability'}" (`green_002`), `resolveSlotValidityText` badge.
- Travelers pill (`blue_002`-tint): `TouchableOpacity` → `onCalculateTravelers?.()`. Text "Calculate for multiple travelers?".
- If `slot.Cities?.length`: "Cities and dates" + count, 2-col grid of selectable city buttons (`place` icon + `city.Name`, `check-circle`/`radio-button-unchecked`, `event` + `city.DateLabel`); press → `onSelectCity(slot.Id, city.Id)` + internal selected state; selected border `purple_001`.
- Disclaimer row (same copy/bg as the card).
- Footer no-op Apply button "Apply now with {priceLabel}", disabled when no cities (mirrors web `canApply`).
- Selected city = `Cities.find(selectedCityId) || internal || isPrimary || [0]`.

- [ ] **Step 1: failing test**

```tsx
// __tests__/AppointmentCitySheet.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import AppointmentCitySheet from '../src/components/countryscreen/AppointmentCitySheet';
import type { PdpAppointmentSlot } from '../src/services/b2cTypes';

const slot: PdpAppointmentSlot = {
  Id: 's1', Title: 'Tourist visa', DateLabel: '25 May 2026',
  SkuPrice: 450, SkuCurrencyCode: 'AED',
  Cities: [
    { Id: 'c1', Name: 'Abu Dhabi', DateLabel: '25 May 2026', IsPrimary: true },
    { Id: 'c2', Name: 'Dubai', DateLabel: '27 May 2026' },
  ],
};

describe('AppointmentCitySheet', () => {
  it('renders cities and fires onSelectCity', () => {
    const onSelectCity = jest.fn();
    const { getByText } = render(
      <AppointmentCitySheet visible slot={slot} onClose={jest.fn()} onSelectCity={onSelectCity} />,
    );
    expect(getByText('Abu Dhabi')).toBeTruthy();
    fireEvent.press(getByText('Dubai'));
    expect(onSelectCity).toHaveBeenCalledWith('s1', 'c2');
  });

  it('fires onCalculateTravelers from the pill', () => {
    const onCalc = jest.fn();
    const { getByText } = render(
      <AppointmentCitySheet visible slot={slot} onClose={jest.fn()} onCalculateTravelers={onCalc} />,
    );
    fireEvent.press(getByText('Calculate for multiple travelers?'));
    expect(onCalc).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2-4: run-fail → implement → run-pass + tsc.**
- [ ] **Step 5: Commit** — part of junction #4.

---

### Task 4: Other visa options section

**Files:**
- Create: `src/components/countryscreen/OtherVisaOptionsSection.tsx`
- Test: `__tests__/OtherVisaOptionsSection.test.tsx`

Port of `other-visa-options-section.tsx`. Pure component (navigation lifted to a callback for testability). Props:
`{ title?: string; subtitle?: string; options: PdpOtherVisaOption[]; onSelectOption?: (option: PdpOtherVisaOption) => void }`.
- Returns `null` when `options.length === 0`.
- Section card; header `title || 'Other visa options'` + optional subtitle.
- Each option card (`TouchableOpacity` → `onSelectOption(option)`): flag image (`{uri: option.Flag}` if http/`/`, else 2-letter `CountryCode2` initials in a circle), `CountryName`, availability badge `{AvailabilityLabel} · Earliest at` if present, relative label (`formatRelativeLabel(option.DateLabel)` → "In N days"/"Today"/"Live availability"), `event` + `DateLabel`, `place` + `LocationLabel`, divider, `VisaLabel || 'Tourism, Business & Short stay'` + optional `EligibilityLabel`.
- Port `parseDisplayDate`/`daysUntil`/`formatRelativeLabel` verbatim from web (pure date helpers).

- [ ] **Step 1: failing test**

```tsx
// __tests__/OtherVisaOptionsSection.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import OtherVisaOptionsSection from '../src/components/countryscreen/OtherVisaOptionsSection';

describe('OtherVisaOptionsSection', () => {
  const options = [
    { CountryCode2: 'ES', CountryCode3: 'ESP', CountryName: 'Spain', DateLabel: '01 Jun 2026', LocationLabel: 'Abu Dhabi', VisaLabel: 'Tourist Sticker Visa', EligibilityLabel: 'Eligible for Germany travel' },
  ];

  it('renders nothing when empty', () => {
    const { toJSON } = render(<OtherVisaOptionsSection options={[]} />);
    expect(toJSON()).toBeNull();
  });

  it('renders an option and fires onSelectOption', () => {
    const onSelect = jest.fn();
    const { getByText } = render(<OtherVisaOptionsSection options={options} onSelectOption={onSelect} />);
    expect(getByText('Spain')).toBeTruthy();
    fireEvent.press(getByText('Spain'));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ CountryCode2: 'ES' }));
  });
});
```

- [ ] **Step 2-4: run-fail → implement → run-pass + tsc.**
- [ ] **Step 5: Commit** — junction #4 (with Task 3).

```bash
git add src/components/countryscreen/AppointmentCitySheet.tsx __tests__/AppointmentCitySheet.test.tsx \
  src/components/countryscreen/OtherVisaOptionsSection.tsx __tests__/OtherVisaOptionsSection.test.tsx
git commit -m "feat(pdp): appointment city sheet + other-visa-options section"
```

---

### Task 5: Appointment sticky bar + controllable traveler calculator

**Files:**
- Create: `src/components/countryscreen/AppointmentStickyBar.tsx`
- Modify: `src/components/countryscreen/MultipleTravelersCalculator.tsx` (additive controlled props)

**`AppointmentStickyBar`** — mirrors `StickyApplyNowBar` chrome (absolute bottom container, white, top border `blue_002`, `onMeasureHeight` via `onLayout`, `ChatbotLauncher` floated when `!hideChatbotLauncher`). Single full-width primary button "Choose appointment city" (`blue_015`, `proceedButton`-style) → `onChooseCity`. Props: `{ hideChatbotLauncher?: boolean; onChooseCity: () => void; onMeasureHeight?: (h: number) => void; disabled?: boolean }`. Import `ChatbotLauncher` from `'../homescreen/ChatbotLauncher'`.

**`MultipleTravelersCalculator`** additive props (backward compatible):
- Add to `Props`: `open?: boolean; onClose?: () => void; showTrigger?: boolean`.
- `const isControlled = open !== undefined; const sheetVisible = isControlled ? open : visible;`
- Replace internal `visible` reads with `sheetVisible`; `setVisible(false)`/close → `isControlled ? onClose?.() : setVisible(false)`; open → `setVisible(true)` (trigger path only).
- Wrap the trigger `TouchableOpacity` in `{showTrigger !== false && (...)}`.
- When controlled with `showTrigger === false` and `!option`, still return null (no UI). Existing call site (`<MultipleTravelersCalculator option={selectedPdpOption} />`) is unchanged in behavior.

- [ ] **Step 1: failing test** (controlled open)

```tsx
// __tests__/MultipleTravelersCalculatorControlled.test.tsx
import React from 'react';
import { render } from '@testing-library/react-native';
import MultipleTravelersCalculator from '../src/components/countryscreen/MultipleTravelersCalculator';

const option = { SkuId: 's', Title: 'Tourist visa', Price: 450, CurrencyCode: 'AED', PurposeLabel: 'Tourist', TravelerPrices: [{ TravelerType: 'ADT', Label: 'Adult', Price: 450, CurrencyCode: 'AED', IsRepresentative: true }] };

it('shows the sheet when controlled open=true with the trigger hidden', () => {
  const { queryByText, getAllByText } = render(
    <MultipleTravelersCalculator option={option as any} open showTrigger={false} onClose={jest.fn()} />,
  );
  // trigger hidden, but the sheet title (same copy) is present because open
  expect(getAllByText('Calculate for multiple travelers?').length).toBeGreaterThan(0);
  expect(queryByText('Total amount')).toBeTruthy();
});
```

- [ ] **Step 2-4: run-fail → implement → run-pass + tsc.**
- [ ] **Step 5: Commit** — junction #5a.

```bash
git add src/components/countryscreen/AppointmentStickyBar.tsx \
  src/components/countryscreen/MultipleTravelersCalculator.tsx \
  __tests__/MultipleTravelersCalculatorControlled.test.tsx
git commit -m "feat(pdp): appointment sticky bar + controllable traveler calculator"
```

---

### Task 6: countryScreen integration

**Files:**
- Modify: `src/screens/countryScreen.tsx`

- [ ] **Step 1: imports** — add the 4 new components + `AppointmentStickyBar`, and `PdpAppointmentSlot`, `PdpOtherVisaOption` types. Build country nav helper reusing the existing `MoreDestinationsSection`/notification country-builder pattern.

- [ ] **Step 2: derive state** (near other `useState`/`useMemo`):

```tsx
const appointment = pdpData?.AppointmentAvailability;
const requiresAppointment = Boolean(pdpData?.RequiresAppointment || appointment);
const appointmentSlots = appointment?.Slots || [];
const fallbackOptions = pdpData?.VisaGroups?.flatMap(g => g.Options || []) || [];
const [activeSlotId, setActiveSlotId] = useState<string | undefined>(undefined);
const [selectedCityId, setSelectedCityId] = useState<string | undefined>(undefined);
const [citySheetVisible, setCitySheetVisible] = useState(false);
const [travelerCalcOpen, setTravelerCalcOpen] = useState(false);
const activeSlot = useMemo(
  () => appointmentSlots.find(s => s.Id === activeSlotId)
     || appointmentSlots.find(s => s.IsSelected)
     || appointmentSlots[0],
  [appointmentSlots, activeSlotId],
);
const activeOptionView = useMemo(() => toAppointmentOptionView(selectedPdpOption), [selectedPdpOption]);
```

- [ ] **Step 3: gate the visa card** (~line 1085) — wrap existing `visaInfo.price ? <VisaInfoCard/> : <VisaInfoCardSkeleton/>` so appointment replaces it:

```tsx
{requiresAppointment ? (
  <>
    <AppointmentAvailabilityCard
      availability={appointment!}
      activeOption={selectedPdpOption || undefined}
      fallbackOptions={fallbackOptions}
      activeSlotId={activeSlot?.Id}
      onSelectSlot={slot => { setActiveSlotId(slot.Id); setSelectedCityId(undefined); setCitySheetVisible(true); }}
      onSelectFallbackOption={opt => applyPdpOption(opt)}
      onApply={() => {}}
    />
    {(appointment?.OtherVisaOptions?.length ?? 0) > 0 && (
      <OtherVisaOptionsSection
        title={appointment?.OtherVisaOptionsTitle}
        subtitle={appointment?.OtherVisaOptionsSubtitle}
        options={appointment!.OtherVisaOptions!}
        onSelectOption={navigateToOtherVisaOption}
      />
    )}
  </>
) : visaInfo.price ? (
  <VisaInfoCard ... /> /* existing, unchanged */
) : (
  <VisaInfoCardSkeleton />
)}
```

- [ ] **Step 4: traveler calculator** — keep the existing `<MultipleTravelersCalculator option={selectedPdpOption} />` for the non-appointment path; in appointment mode render it controlled & trigger-hidden so the sheet pill drives it:

```tsx
{requiresAppointment ? (
  <MultipleTravelersCalculator option={selectedPdpOption} open={travelerCalcOpen} showTrigger={false} onClose={() => setTravelerCalcOpen(false)} />
) : (
  <MultipleTravelersCalculator option={selectedPdpOption} />
)}
```

- [ ] **Step 5: city sheet** — render once near the screen's other modals/toasts:

```tsx
<AppointmentCitySheet
  visible={citySheetVisible}
  onClose={() => setCitySheetVisible(false)}
  slot={activeSlot}
  optionView={activeOptionView}
  selectedCityId={selectedCityId}
  onSelectCity={(_slotId, cityId) => setSelectedCityId(cityId)}
  onApply={() => {}}
  onCalculateTravelers={() => setTravelerCalcOpen(true)}
/>
```

- [ ] **Step 6: sticky footer** (~line 1197) — swap by mode:

```tsx
{requiresAppointment ? (
  appointmentSlots.length > 0 ? (
    <AppointmentStickyBar
      hideChatbotLauncher={hideChatbotLauncher}
      onChooseCity={() => { setCitySheetVisible(true); }}
      onMeasureHeight={handleStickyBarMeasure}
    />
  ) : null
) : (
  <StickyApplyNowBar ... /> /* existing, unchanged */
)}
```

- [ ] **Step 7: nav helper** — `navigateToOtherVisaOption(option)` builds a country object from `CountryCode2`/`CountryName` (carry current nat/res) and `navigation.push('CountryScreen', {...})` mirroring the existing destination-navigation pattern in this file.

- [ ] **Step 8: Verify** — `npx tsc --noEmit --pretty false` (clean) and `npm test -- --runInBand` (all suites green, incl. the 4 new ones).

- [ ] **Step 9: Commit** — junction #5 (final).

```bash
git add src/screens/countryScreen.tsx
git commit -m "feat(pdp): wire appointment availability into the mobile country screen"
```

---

## Commit junctions (local)
1. ✅ Web key-prop fix (`JETT-VISA-WEB`, `2b9ef15`).
2. ✅ Spec (`2a8a146`).
3. Adapter + availability/slot cards (Task 1-2).
4. City sheet + other-visa-options (Task 3-4).
5. Sticky bar + calculator (Task 5) and countryScreen integration (Task 6).

## Self-review
- **Spec coverage:** availability card ✓ (T2), slot card ✓ (T2), city sheet ✓ (T3), other-visa-options ✓ (T4), sticky "Choose appointment city" ✓ (T5/6), functional travelers pill ✓ (T5/6), adapter ✓ (T1), gating/replacement/no-op apply/currency ✓ (T6). All spec items mapped.
- **Placeholders:** none — adapter is full code; components have concrete prop/structure specs + ported web source; tests are concrete.
- **Type consistency:** `AppointmentOptionView`, `toAppointmentOptionView`, `resolveSlot*` names consistent across T1/T2/T3/T6; component prop names consistent with the integration call sites in T6.
