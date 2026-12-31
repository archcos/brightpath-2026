import { useState } from 'react';

import { TextField } from '@/components/ui/text-field';

export const EMPTY_PASSWORD = { password: '', confirm: '' };
export type NewPassword = typeof EMPTY_PASSWORD;

/** Same rule as the server (at least 8 characters), and typed the same twice. */
export const isPasswordReady = ({ password, confirm }: NewPassword) => password.length >= 8 && password === confirm;

type Props = {
  label?: string;
  value: NewPassword;
  onChange: (value: NewPassword) => void;
  onSubmit?: () => void;
};

/** Choosing a password: typed twice, so a typo can't lock anyone out. */
export function NewPasswordFields({ label = 'Password', value, onChange, onSubmit }: Props) {
  const [left, setLeft] = useState(false);
  const { password, confirm } = value;
  // While they are still typing, complain only once it can no longer match.
  const mismatch = !!confirm && confirm !== password && (left || !password.startsWith(confirm));
  const shared = {
    secureTextEntry: true,
    autoCapitalize: 'none',
    autoComplete: 'new-password',
    textContentType: 'newPassword',
    maxLength: 72,
  } as const;

  return (
    <>
      <TextField
        {...shared}
        label={label}
        icon="lock"
        placeholder="At least 8 characters"
        value={password}
        onChangeText={(text) => onChange({ ...value, password: text })}
        error={password && password.length < 8 ? 'At least 8 characters' : undefined}
      />
      <TextField
        {...shared}
        label={`Confirm ${label.toLowerCase()}`}
        icon="lock"
        placeholder="Type it again"
        value={confirm}
        onChangeText={(text) => onChange({ ...value, confirm: text })}
        onFocus={() => setLeft(false)}
        onBlur={() => setLeft(true)}
        error={mismatch ? "Passwords don't match" : undefined}
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />
    </>
  );
}
