import { forwardRef } from 'react';
import type { TextInput, TextInputProps } from 'react-native';
import { TextField } from '@/components/ui';
import { formatBirthDateForDisplay, parseBirthDateInput } from './birthDate';

type BirthDateFieldProps = Omit<TextInputProps, 'value' | 'onChangeText' | 'keyboardType' | 'maxLength'> & {
  value: string;
  error?: string | null;
  leftAccessory?: React.ReactNode;
  onChangeText: (isoOrPartialDate: string) => void;
};

export const BirthDateField = forwardRef<TextInput, BirthDateFieldProps>(function BirthDateField(
  { value, error, leftAccessory, onChangeText, ...props },
  ref
) {
  return (
    <TextField
      ref={ref}
      {...props}
      label="Fecha de nacimiento"
      placeholder="DD/MM/AAAA"
      keyboardType="numbers-and-punctuation"
      maxLength={10}
      value={formatBirthDateForDisplay(value)}
      error={error}
      leftAccessory={leftAccessory}
      onChangeText={(text) => onChangeText(parseBirthDateInput(text))}
    />
  );
});
