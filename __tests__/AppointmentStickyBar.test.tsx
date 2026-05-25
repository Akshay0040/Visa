import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import AppointmentStickyBar from '../src/components/countryscreen/AppointmentStickyBar';

describe('AppointmentStickyBar', () => {
  it('renders the choose-city CTA and fires onChooseCity', () => {
    const onChooseCity = jest.fn();
    const { getByText } = render(
      <AppointmentStickyBar onChooseCity={onChooseCity} />,
    );
    fireEvent.press(getByText('Choose appointment city'));
    expect(onChooseCity).toHaveBeenCalled();
  });
});
