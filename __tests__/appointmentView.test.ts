import {
  formatVisaAmount,
  toAppointmentOptionView,
  resolveSlotPriceLabel,
  resolveSlotDetailLine,
  resolveSlotValidityText,
} from '../src/utils/appointmentView';
import type { PdpAppointmentSlot, PdpVisaOption } from '../src/services/b2cTypes';

describe('appointmentView', () => {
  const option: PdpVisaOption = {
    SkuId: 'sku1',
    SkuCode: 'TS',
    Title: 'Tourist Sticker visa',
    Price: 450,
    CurrencyCode: 'AED',
    PurposeLabel: 'Tourist',
    PurposeCode: 'TO',
    VisaModeLabel: 'Sticker visa',
    VisaModeCode: 'SV',
    StayDurationLabel: '30-day stay',
    EntryTypeLabel: 'Multiple entry',
    StayWindowLabel: '',
    ValidityLabel: '180 days',
  };

  it('formats amounts by currency', () => {
    expect(formatVisaAmount(450, 'AED')).toBe('AED 450');
    expect(formatVisaAmount(2100, 'INR')).toBe('₹2100');
    expect(formatVisaAmount(0, 'INR')).toBeUndefined();
    expect(formatVisaAmount(undefined, 'INR')).toBeUndefined();
  });

  it('maps an option to a view', () => {
    const view = toAppointmentOptionView(option)!;
    expect(view.priceLabel).toBe('AED 450');
    expect(view.purposeTitle).toBe('Tourist visa');
    expect(view.validityText).toBe('Validity: 180 days');
    expect(view.detailLine).toContain('30-day stay');
    expect(view.detailLine).toContain('Multiple entry');
  });

  it('returns undefined for a missing option', () => {
    expect(toAppointmentOptionView(undefined)).toBeUndefined();
    expect(toAppointmentOptionView(null)).toBeUndefined();
  });

  it('prefers slot fields over the option (slot wins)', () => {
    const slot: PdpAppointmentSlot = {
      Id: 's1',
      Title: 'Business only',
      DateLabel: '10 Mar 2026',
      SkuPrice: 600,
      SkuCurrencyCode: 'AED',
      SkuStayDurationLabel: '90-day stay',
    };
    const view = toAppointmentOptionView(option);
    expect(resolveSlotPriceLabel(slot, view)).toBe('AED 600');
    expect(resolveSlotDetailLine(slot, view)).toContain('90-day stay');
  });

  it('falls back to the option when slot fields are empty', () => {
    const slot: PdpAppointmentSlot = { Id: 's2', Title: 'X', DateLabel: 'd' };
    const view = toAppointmentOptionView(option);
    expect(resolveSlotPriceLabel(slot, view)).toBe('AED 450');
    expect(resolveSlotValidityText(slot, view)).toBe('Validity: 180 days');
  });

  it('prefers an explicit SkuPriceLabel', () => {
    const slot: PdpAppointmentSlot = {
      Id: 's3',
      Title: 'Y',
      DateLabel: 'd',
      SkuPriceLabel: 'AED 999',
      SkuPrice: 600,
      SkuCurrencyCode: 'AED',
    };
    expect(resolveSlotPriceLabel(slot, undefined)).toBe('AED 999');
  });
});
