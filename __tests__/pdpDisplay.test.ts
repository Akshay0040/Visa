import {
  buildVisaAttributeLine,
  buildVisaTitle,
  formatEntryTypeLabel,
  formatProcessingDaysLabel,
  formatProcessingTypeLabel,
  formatStayDurationLabel,
  formatStayWindowLabel,
  formatValidityBadge,
  isAdultTravelerType,
  sameVisaExceptProcessing,
} from '../src/utils/pdpDisplay';
import type { PdpVisaOption } from '../src/services/b2cTypes';

describe('pdpDisplay', () => {
  const standardGermany: PdpVisaOption = {
    SkuId: 'de-standard',
    SkuCode: 'DE_TO_SV_D30D_SGL_STD',
    DifferentiatorLabel: 'Option 3',
    VisaModeCode: 'SV',
    PurposeCode: 'TO',
    StayDurationCode: 'D30D',
    ValidityCode: 'VV180D',
    EntryTypeCode: 'SGL',
    StayWindowCode: 'WR90D',
    ProcessingCode: 'STD',
    ProcessingMinDays: 11,
    ProcessingMaxDays: 15,
    GetVisaDays: 15,
  };

  it('formats backend codes as customer-facing labels', () => {
    expect(buildVisaTitle(standardGermany)).toBe('Tourist Sticker Visa');
    expect(formatStayDurationLabel(undefined, 'D30D')).toBe('30 days stay');
    expect(formatEntryTypeLabel(undefined, 'MTL')).toBe('Multiple entry');
    expect(formatValidityBadge(undefined, 'VV180D')).toBe('Validity: 180 days');
    expect(formatStayWindowLabel(undefined, 'WR90D')).toBe('90-day stay window');
  });

  it('builds the PDP attribute line without raw codes', () => {
    expect(buildVisaAttributeLine(standardGermany)).toBe(
      'Tourist Sticker Visa • 30 days stay • Single entry • 90-day stay window',
    );
  });

  it('uses processing codes instead of backend option labels for sticky cards', () => {
    expect(formatProcessingTypeLabel(standardGermany)).toBe('Standard visa');
    expect(formatProcessingDaysLabel(standardGermany)).toBe('get in 11-15 days');

    expect(
      formatProcessingTypeLabel({
        ...standardGermany,
        SkuId: 'de-express',
        ProcessingCode: 'EXP',
        DifferentiatorLabel: 'Option 4',
      }),
    ).toBe('Express visa');
  });

  it('groups only equivalent visas when comparing processing options', () => {
    const expressGermany = {
      ...standardGermany,
      SkuId: 'de-express',
      ProcessingCode: 'EXP',
    };
    const differentEntryType = {
      ...standardGermany,
      SkuId: 'de-multi',
      EntryTypeCode: 'MTL',
    };

    expect(sameVisaExceptProcessing(standardGermany, expressGermany)).toBe(true);
    expect(sameVisaExceptProcessing(standardGermany, differentEntryType)).toBe(false);
  });

  it('treats only adult or untyped SKUs as the representative traveler type', () => {
    // Guards the VisaSelectionModal fix: child/infant fares must never become
    // the representative SKU (they undercut the adult price and have no PDP
    // option, which collapsed the processing-speed section on a visa swap).
    expect(isAdultTravelerType('ADT')).toBe(true);
    expect(isAdultTravelerType('adt')).toBe(true);
    expect(isAdultTravelerType('')).toBe(true);
    expect(isAdultTravelerType(undefined)).toBe(true);
    expect(isAdultTravelerType('CHD')).toBe(false);
    expect(isAdultTravelerType('INF')).toBe(false);
  });
});
