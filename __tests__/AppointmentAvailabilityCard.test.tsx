import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import AppointmentAvailabilityCard from '../src/components/countryscreen/AppointmentAvailabilityCard';
import type { PdpAppointmentAvailability } from '../src/services/b2cTypes';

const withSlots: PdpAppointmentAvailability = {
  Title: 'Appointment availability',
  Slots: [
    {
      Id: 's1',
      Title: 'Business only',
      DateLabel: '10 Mar 2026',
      AvailabilityLabel: '4 locations',
      SkuPrice: 2100,
      SkuCurrencyCode: 'INR',
    },
    {
      Id: 's2',
      Title: 'Short stay',
      DateLabel: '10 Mar 2026',
      SkuPrice: 2100,
      SkuCurrencyCode: 'INR',
    },
  ],
};

describe('AppointmentAvailabilityCard', () => {
  it('renders slots and fires onSelectSlot', () => {
    const onSelectSlot = jest.fn();
    const { getByText } = render(
      <AppointmentAvailabilityCard
        availability={withSlots}
        activeSlotId="s1"
        onSelectSlot={onSelectSlot}
      />,
    );
    expect(getByText('Business only')).toBeTruthy();
    expect(getByText('Short stay')).toBeTruthy();
    fireEvent.press(getByText('Short stay'));
    expect(onSelectSlot).toHaveBeenCalledWith(
      expect.objectContaining({ Id: 's2' }),
    );
  });

  it('renders the empty state with a fallback option when there are no slots', () => {
    const { getByText } = render(
      <AppointmentAvailabilityCard
        availability={{
          Slots: [],
          EmptyStateLabel: 'Appointments are currently limited',
        }}
        activeOption={{
          SkuId: 'a',
          Title: 'Tourist visa',
          Price: 2100,
          CurrencyCode: 'INR',
          PurposeLabel: 'Tourist',
        }}
        onSelectSlot={jest.fn()}
      />,
    );
    expect(getByText('Appointments are currently limited')).toBeTruthy();
    expect(getByText('We will book when slots open')).toBeTruthy();
  });
});
