import type { PdpVisaOption } from '../services/b2cTypes';

export const SUBJECT_TO_IMMIGRATION = 'Subject to immigration approval';

const normalize = (value?: string | null) =>
  (value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

const clean = (value?: string | null) => (value || '').trim();

const hasUsefulLabel = (label?: string | null, code?: string | null) => {
  const value = clean(label);
  if (!value || value === '--') return false;
  if (!code) return true;
  return normalize(value) !== normalize(code);
};

const titleCase = (value: string) =>
  value
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase());

const plural = (count: number, singular: string, pluralLabel = `${singular}s`) =>
  count === 1 ? singular : pluralLabel;

const extractPeriod = (value?: string | null) => {
  const raw = clean(value);
  if (!raw) return undefined;

  const normalized = raw.toUpperCase();
  const unitMatch = normalized.match(
    /(\d+)\s*(DAY|DAYS|D|WEEK|WEEKS|W|MONTH|MONTHS|M|YEAR|YEARS|Y)\b/,
  );
  const compactMatch = normalized.match(
    /(?:^|[^A-Z0-9])(?:V|VV|WR)?(\d+)([DWMY])(?:$|[^A-Z0-9])/,
  );
  const fallbackNumber = normalized.match(/(\d+)/);
  const count = Number(
    unitMatch?.[1] || compactMatch?.[1] || fallbackNumber?.[1] || 0,
  );

  if (!count) return undefined;

  const rawUnit = unitMatch?.[2] || compactMatch?.[2] || 'D';
  const unit = rawUnit.startsWith('Y')
    ? plural(count, 'year')
    : rawUnit.startsWith('M')
      ? plural(count, 'month')
      : rawUnit.startsWith('W')
        ? plural(count, 'week')
        : plural(count, 'day');

  return { count, label: `${count} ${unit}` };
};

export const stripVisaSuffix = (value?: string | null) =>
  clean(value).replace(/\s+visa$/i, '').trim();

export const formatPurposeLabel = (
  label?: string | null,
  code?: string | null,
) => {
  if (hasUsefulLabel(label, code)) return stripVisaSuffix(label);

  switch (normalize(code || label)) {
    case 'BUSI':
    case 'BUSINESS':
      return 'Business';
    case 'TO':
    case 'TOUR':
    case 'TOURIST':
    case 'TOURISM':
      return 'Tourist';
    case 'TRAN':
    case 'TRANSIT':
    case 'TR':
      return 'Transit';
    case 'VISIT':
    case 'VI':
      return 'Visit';
    case 'EX':
    case 'EXPRESS':
      return 'Express';
    default:
      return titleCase(code || label || '');
  }
};

export const formatVisaModeLabel = (
  label?: string | null,
  code?: string | null,
) => {
  if (hasUsefulLabel(label, code)) return clean(label);

  switch (normalize(code || label)) {
    case 'EV':
    case 'EVISA':
    case 'E VISA':
      return 'E-Visa';
    case 'SV':
    case 'STICKER':
    case 'STICKERVISA':
      return 'Sticker Visa';
    case 'VOA':
    case 'ONARRIVAL':
      return 'Visa on Arrival';
    case 'VF':
    case 'VISAFREE':
      return 'Visa free';
    case 'ET':
    case 'ETA':
      return 'ETA';
    default:
      return titleCase(code || label || '');
  }
};

export const formatEntryTypeLabel = (
  label?: string | null,
  code?: string | null,
) => {
  if (hasUsefulLabel(label, code)) return clean(label);

  switch (normalize(code || label)) {
    case 'SGL':
    case 'SINGL':
    case 'SINGLE':
      return 'Single entry';
    case 'MTL':
    case 'MULT':
    case 'MULTI':
    case 'MULTIPLE':
      return 'Multiple entry';
    default: {
      const fallback = titleCase(code || label || '');
      return fallback ? `${fallback.replace(/\s+Entry$/i, '')} entry` : '';
    }
  }
};

export const formatStayDurationLabel = (
  label?: string | null,
  code?: string | null,
) => {
  const source = hasUsefulLabel(label, code) ? clean(label) : '';
  const value = source || extractPeriod(code || label)?.label || titleCase(code || label || '');
  if (!value) return '';
  return /\bstay\b/i.test(value) ? value : `${value} stay`;
};

export const formatValidityValue = (
  label?: string | null,
  code?: string | null,
) => {
  const source = hasUsefulLabel(label, code) ? clean(label) : '';
  const value =
    source.replace(/^validity:\s*/i, '') ||
    extractPeriod(code || label)?.label ||
    titleCase(code || label || '');
  return value;
};

export const formatValidityBadge = (
  label?: string | null,
  code?: string | null,
) => {
  const value = formatValidityValue(label, code);
  return value ? `Validity: ${value}` : '';
};

export const formatStayWindowLabel = (
  label?: string | null,
  code?: string | null,
) => {
  if (hasUsefulLabel(label, code)) return clean(label);

  const raw = clean(code || label);
  if (!raw) return '';
  const numbers = Array.from(raw.matchAll(/\d+/g)).map(match => Number(match[0]));
  if (numbers.length >= 2) {
    return `${numbers[0]} days within ${numbers[1]} days`;
  }
  if (numbers.length === 1) {
    return `${numbers[0]}-day stay window`;
  }
  return titleCase(raw);
};

export const formatProcessingType = (
  label?: string | null,
  code?: string | null,
) => {
  const normalized = normalize(code || label);
  if (['INST', 'INSTANT'].includes(normalized)) return 'Instant';
  if (['EXP', 'EXPRS', 'EXPRSS', 'EXPRESS', 'PRIOR'].includes(normalized)) {
    return 'Express';
  }
  if (['STD', 'STAND', 'STANDARD', 'NORMAL'].includes(normalized)) {
    return 'Standard';
  }

  if (hasUsefulLabel(label, code)) {
    const stripped = clean(label).replace(/^get\s+in\s+/i, '').trim();
    if (!/^\d/.test(stripped)) return titleCase(stripped);
  }

  return titleCase(code || label || '');
};

export const formatProcessingTypeLabel = (option: PdpVisaOption) => {
  const base =
    formatProcessingType(option.DifferentiatorLabel, option.ProcessingCode) ||
    formatProcessingType(option.ProcessingLabel, option.ProcessingCode) ||
    formatProcessingType(option.Title, option.ProcessingCode);
  return base ? `${base.replace(/\s+visa$/i, '')} visa` : 'Visa';
};

export const formatProcessingNameLabel = (option: PdpVisaOption) =>
  clean(option.ProcessingName) ||
  formatProcessingType(option.DifferentiatorLabel, option.ProcessingCode) ||
  formatProcessingType(option.ProcessingLabel, option.ProcessingCode) ||
  formatProcessingType(option.Title, option.ProcessingCode) ||
  'Standard';

export const formatProcessingFeeLabel = (option: PdpVisaOption) =>
  clean(option.ProcessingName) ||
  formatProcessingType(option.DifferentiatorLabel, option.ProcessingCode) ||
  formatProcessingType(option.ProcessingLabel, option.ProcessingCode) ||
  formatProcessingType(option.Title, option.ProcessingCode) ||
  'Standard';

export const formatProcessingDaysLabel = (option: PdpVisaOption) => {
  if (option.ProcessingLabel && /^get\s+in\s+/i.test(option.ProcessingLabel)) {
    return option.ProcessingLabel.replace(/^Get/i, 'get');
  }

  const min = option.ProcessingMinDays || 0;
  const max = option.GetVisaDays || option.ProcessingMaxDays || min;
  if (min > 0 && max > 0 && min !== max) return `get in ${min}-${max} days`;
  if (max > 0) return `get in ${max} ${plural(max, 'day')}`;
  return '';
};

export const formatHeroProcessingLabel = (option?: PdpVisaOption | null) => {
  if (!option) return '';
  if (option.ProcessingLabel?.trim()) return option.ProcessingLabel.trim();

  const min = option.ProcessingMinDays || 0;
  const max = option.GetVisaDays || option.ProcessingMaxDays || min;
  if (min > 0 && max > 0 && min !== max) return `Get in ${min}-${max} days`;
  if (max > 0) return `Get in ${max} ${plural(max, 'day')}`;
  return '';
};

export const buildVisaTitle = (option: PdpVisaOption) => {
  const purpose = formatPurposeLabel(option.PurposeLabel, option.PurposeCode);
  const mode = formatVisaModeLabel(option.VisaModeLabel, option.VisaModeCode);
  return [purpose, mode].filter(Boolean).join(' ') || option.Title || '';
};

export const buildVisaAttributeLine = (option: PdpVisaOption) =>
  [
    buildVisaTitle(option),
    formatStayDurationLabel(option.StayDurationLabel, option.StayDurationCode),
    formatEntryTypeLabel(option.EntryTypeLabel, option.EntryTypeCode),
    formatStayWindowLabel(option.StayWindowLabel, option.StayWindowCode),
  ]
    .filter(Boolean)
    .join(' • ');

const dimensionValue = (
  option: PdpVisaOption,
  key: keyof Pick<
    PdpVisaOption,
    | 'VisaModeCode'
    | 'PurposeCode'
    | 'StayDurationCode'
    | 'ValidityCode'
    | 'EntryTypeCode'
    | 'StayWindowCode'
  >,
) => normalize(option[key]);

export const sameVisaExceptProcessing = (
  left?: PdpVisaOption | null,
  right?: PdpVisaOption | null,
) => {
  if (!left || !right) return false;

  const keys: Array<keyof Pick<
    PdpVisaOption,
    | 'VisaModeCode'
    | 'PurposeCode'
    | 'StayDurationCode'
    | 'ValidityCode'
    | 'EntryTypeCode'
    | 'StayWindowCode'
  >> = [
    'VisaModeCode',
    'PurposeCode',
    'StayDurationCode',
    'ValidityCode',
    'EntryTypeCode',
    'StayWindowCode',
  ];

  return keys.every(key => dimensionValue(left, key) === dimensionValue(right, key));
};

export const processingRank = (option: PdpVisaOption) => {
  const value = formatProcessingFeeLabel(option).toLowerCase();
  if (value.includes('standard')) return 0;
  if (value.includes('express')) return 1;
  if (value.includes('instant')) return 2;
  return 3;
};

// The PDP + processing-speed options represent the adult (ADT) product. The
// VisaSelectionModal must never pick a child/infant fare as the representative
// SKU: child fares undercut the adult price and have no matching PDP option, so
// returning to a multi-processing visa would collapse the processing section and
// show a wrong (child) price. Treat a missing traveler type as adult.
export const isAdultTravelerType = (travelerType?: string | null) => {
  const value = (travelerType || '').trim().toUpperCase();
  return value === '' || value === 'ADT';
};
