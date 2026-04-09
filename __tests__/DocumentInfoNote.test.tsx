import React from 'react';
import { render } from '@testing-library/react-native';
import DocumentInfoNote from '../src/components/application/applicationComponents/DocumentInfoNote';

// Mock ScaleFont so it returns raw value
jest.mock('../src/common/ScaleFonts', () => ({
  ScaleFont: (v: number) => v,
}));

jest.mock('../src/common/Fonts', () => ({
  Fonts: { PoppinsRegular: 'Poppins-Regular' },
}));

describe('DocumentInfoNote', () => {
  test('renders with default iconSize when not provided', () => {
    const { getByTestId } = render(
      <DocumentInfoNote text="Test note" icon={1} />,
    );

    const icon = getByTestId('document-icon');

    expect(icon.props.style[1].width).toBe(14);
    expect(icon.props.style[1].height).toBe(14);
  });

  test('renders with custom iconSize', () => {
    const { getByTestId } = render(
      <DocumentInfoNote text="Test note" icon={1} iconSize={30} />,
    );

    const icon = getByTestId('document-icon');

    expect(icon.props.style[1].width).toBe(30);
    expect(icon.props.style[1].height).toBe(30);
  });

  test("renders icon container", () => {
  const { getByTestId } = render(
    <DocumentInfoNote text="Test example" icon={1} />
  );

  // Access the parent icon container
  const iconContainer = getByTestId("document-icon").parent;

  expect(iconContainer).toBeTruthy();
});

});
