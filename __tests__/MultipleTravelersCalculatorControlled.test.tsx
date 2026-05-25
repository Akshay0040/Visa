import React from 'react';
import { render } from '@testing-library/react-native';
import MultipleTravelersCalculator from '../src/components/countryscreen/MultipleTravelersCalculator';
import type { PdpVisaOption } from '../src/services/b2cTypes';

const option: PdpVisaOption = {
  SkuId: 's',
  Title: 'Tourist visa',
  Price: 450,
  CurrencyCode: 'AED',
  PurposeLabel: 'Tourist',
  TravelerPrices: [
    {
      TravelerType: 'ADT',
      Label: 'Adult',
      Price: 450,
      CurrencyCode: 'AED',
      IsRepresentative: true,
    },
  ],
};

describe('MultipleTravelersCalculator (controlled)', () => {
  it('opens the sheet when controlled open=true with the trigger hidden', () => {
    const { queryByText } = render(
      <MultipleTravelersCalculator
        option={option}
        open
        showTrigger={false}
        onClose={jest.fn()}
      />,
    );
    // The sheet body is rendered because open=true.
    expect(queryByText('Total amount')).toBeTruthy();
  });

  it('keeps the sheet closed when controlled open=false', () => {
    const { queryByText } = render(
      <MultipleTravelersCalculator
        option={option}
        open={false}
        showTrigger={false}
        onClose={jest.fn()}
      />,
    );
    expect(queryByText('Total amount')).toBeNull();
  });
});
