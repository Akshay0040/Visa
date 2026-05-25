import type { PdpAppointmentSlot, PdpVisaOption } from '../services/b2cTypes';
import {
  buildVisaTitle,
  formatEntryTypeLabel,
  formatPurposeLabel,
  formatStayDurationLabel,
  formatStayWindowLabel,
  formatValidityValue,
} from './pdpDisplay';

// Mirrors countryScreen's formatPdpAmount + the web formatPrice contract:
// ₹ for INR, "<CUR> <amount>" otherwise (so AED shows "AED 450"). Returns
// undefined for missing/non-positive amounts so callers can fall back.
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
  parts.map(part => part?.trim()).filter(Boolean).join(' · ');

// Maps a PDP visa option to the web-equivalent label fields the appointment
// surface needs, reusing the existing pdpDisplay formatters so the appointment
// card/sheet read exactly like the rest of the PDP.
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

// Slot-first resolution (slot wins, option is the fallback) — mirrors the web
// sheet's buildPriceLabel / buildDetailLine.
export const resolveSlotPriceLabel = (
  slot?: PdpAppointmentSlot,
  option?: AppointmentOptionView,
): string =>
  slot?.SkuPriceLabel ||
  formatVisaAmount(slot?.SkuPrice, slot?.SkuCurrencyCode) ||
  slot?.PriceLabel ||
  option?.priceLabel ||
  'Price unavailable';

export const resolveSlotDetailLine = (
  slot?: PdpAppointmentSlot,
  option?: AppointmentOptionView,
): string =>
  joinDot([
    slot?.SkuTitle || option?.title || slot?.Title,
    slot?.SkuStayDurationLabel || option?.stayDurationLabel,
    slot?.SkuEntryTypeLabel || option?.entryTypeLabel,
    slot?.SkuStayWindowLabel || option?.stayWindowLabel,
  ]) ||
  option?.detailLine ||
  '';

export const resolveSlotValidityText = (
  slot?: PdpAppointmentSlot,
  option?: AppointmentOptionView,
): string | undefined => {
  const raw = (slot?.SkuValidityLabel || '').trim();
  if (raw) return /validity/i.test(raw) ? raw : `Validity: ${raw}`;
  return option?.validityText;
};
