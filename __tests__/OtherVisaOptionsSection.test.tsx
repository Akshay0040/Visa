import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import OtherVisaOptionsSection from '../src/components/countryscreen/OtherVisaOptionsSection';

describe('OtherVisaOptionsSection', () => {
  const options = [
    {
      CountryCode2: 'ES',
      CountryCode3: 'ESP',
      CountryName: 'Spain',
      DateLabel: '01 Jun 2026',
      LocationLabel: 'Abu Dhabi',
      VisaLabel: 'Tourist Sticker Visa',
      EligibilityLabel: 'Eligible for Germany travel',
    },
  ];

  it('renders nothing when empty', () => {
    const { toJSON } = render(<OtherVisaOptionsSection options={[]} />);
    expect(toJSON()).toBeNull();
  });

  it('renders an option and fires onSelectOption', () => {
    const onSelect = jest.fn();
    const { getByText } = render(
      <OtherVisaOptionsSection options={options} onSelectOption={onSelect} />,
    );
    expect(getByText('Spain')).toBeTruthy();
    expect(getByText('Eligible for Germany travel')).toBeTruthy();
    fireEvent.press(getByText('Spain'));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ CountryCode2: 'ES' }),
    );
  });
});
