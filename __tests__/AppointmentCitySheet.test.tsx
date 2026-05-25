import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import AppointmentCitySheet from '../src/components/countryscreen/AppointmentCitySheet';
import type { PdpAppointmentSlot } from '../src/services/b2cTypes';

const slot: PdpAppointmentSlot = {
  Id: 's1',
  Title: 'Tourist visa',
  DateLabel: '25 May 2026',
  SkuPrice: 450,
  SkuCurrencyCode: 'AED',
  Cities: [
    { Id: 'c1', Name: 'Abu Dhabi', DateLabel: '25 May 2026', IsPrimary: true },
    { Id: 'c2', Name: 'Dubai', DateLabel: '27 May 2026' },
  ],
};

describe('AppointmentCitySheet', () => {
  it('renders the cities and fires onSelectCity', () => {
    const onSelectCity = jest.fn();
    const { getByText } = render(
      <AppointmentCitySheet
        visible
        slot={slot}
        onClose={jest.fn()}
        onSelectCity={onSelectCity}
      />,
    );
    expect(getByText('Abu Dhabi')).toBeTruthy();
    expect(getByText('Dubai')).toBeTruthy();
    fireEvent.press(getByText('Dubai'));
    expect(onSelectCity).toHaveBeenCalledWith('s1', 'c2');
  });

  it('fires onCalculateTravelers from the pill', () => {
    const onCalc = jest.fn();
    const { getByText } = render(
      <AppointmentCitySheet
        visible
        slot={slot}
        onClose={jest.fn()}
        onCalculateTravelers={onCalc}
      />,
    );
    fireEvent.press(getByText('Calculate for multiple travelers?'));
    expect(onCalc).toHaveBeenCalled();
  });

  it('shows the resolved price in the apply CTA', () => {
    const { getByText } = render(
      <AppointmentCitySheet visible slot={slot} onClose={jest.fn()} />,
    );
    expect(getByText('Apply now with AED 450')).toBeTruthy();
  });
});
