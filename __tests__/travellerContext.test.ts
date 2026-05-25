import { resolveTravellerContext } from '../src/utils/travellerContext';

describe('resolveTravellerContext', () => {
  it('fills the nationality code from a lower-priority source when the profile only carries residency', () => {
    const result = resolveTravellerContext({
      profileContext: { residencyCode: 'AE', residencyName: 'United Arab Emirates' },
      storageContext: { nationalityCode: 'IN', nationalityName: 'Indian' },
    });

    expect(result.nationalityCode).toBe('IN');
    expect(result.residencyCode).toBe('AE');
  });

  it('does not let a names-only profile shadow ISO codes from a lower-priority source', () => {
    const result = resolveTravellerContext({
      profileContext: { nationalityName: 'Indian', residencyName: 'United Arab Emirates' },
      defaultContext: { nationalityCode: 'IN', residencyCode: 'AE' },
    });

    expect(result.nationalityCode).toBe('IN');
    expect(result.residencyCode).toBe('AE');
    // Names stay available for FAQ token interpolation ([Nationality]/[Residence]).
    expect(result.nationalityName).toBe('Indian');
    expect(result.residencyName).toBe('United Arab Emirates');
  });

  it('combines a residency-only market default with a stored nationality (the AE market case)', () => {
    const result = resolveTravellerContext({
      // selectedCountry passes names without codes
      profileContext: { residencyName: 'United Arab Emirates' },
      storageContext: { nationalityCode: 'IN', nationalityName: 'Indian' },
      marketContext: { residencyCode: 'AE', residencyName: 'United Arab Emirates' },
    });

    expect(result.nationalityCode).toBe('IN');
    expect(result.residencyCode).toBe('AE');
  });

  it('keeps a fully-specified profile as the winner', () => {
    const result = resolveTravellerContext({
      profileContext: {
        nationalityCode: 'US',
        nationalityName: 'American',
        residencyCode: 'AE',
        residencyName: 'United Arab Emirates',
      },
      storageContext: { nationalityCode: 'IN', residencyCode: 'IN' },
    });

    expect(result.nationalityCode).toBe('US');
    expect(result.residencyCode).toBe('AE');
    expect(result.source).toBe('profile');
  });

  it('returns the default source when nothing is provided', () => {
    const result = resolveTravellerContext({});

    expect(result.nationalityCode).toBeUndefined();
    expect(result.residencyCode).toBeUndefined();
    expect(result.source).toBe('default');
  });
});
