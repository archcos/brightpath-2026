import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';

import { EMPTY_PASSWORD, isPasswordReady, NewPasswordFields } from '@/components/new-password-fields';
import { SettingsProvider } from '@/context/settings-context';

function Form() {
  const [value, setValue] = useState(EMPTY_PASSWORD);
  return (
    <SettingsProvider>
      <NewPasswordFields value={value} onChange={setValue} />
    </SettingsProvider>
  );
}

test('a password is ready only when it is long enough and typed the same twice', () => {
  expect(isPasswordReady({ password: 'sunflower', confirm: 'sunflower' })).toBe(true);
  expect(isPasswordReady({ password: 'sunflower', confirm: 'sunflowe' })).toBe(false);
  expect(isPasswordReady({ password: 'sunflower', confirm: 'Sunflower' })).toBe(false);
  expect(isPasswordReady({ password: 'short', confirm: 'short' })).toBe(false);
  expect(isPasswordReady(EMPTY_PASSWORD)).toBe(false);
});

test('says the passwords differ, but not while the second one is still being typed', async () => {
  await render(<Form />);
  const confirm = screen.getByLabelText('Confirm password');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'sunflower');

  await fireEvent.changeText(confirm, 'sunf');
  expect(screen.queryByText("Passwords don't match")).toBeNull();
  await fireEvent(confirm, 'blur');
  expect(screen.getByText("Passwords don't match")).toBeTruthy();
  await fireEvent(confirm, 'focus');
  await fireEvent.changeText(confirm, 'sunx');
  expect(screen.getByText("Passwords don't match")).toBeTruthy();
  await fireEvent.changeText(confirm, 'sunflower');
  expect(screen.queryByText("Passwords don't match")).toBeNull();
});
