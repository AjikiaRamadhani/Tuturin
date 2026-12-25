import React from 'react';
import { TextInput } from 'react-native';
import { T } from '../../components/ui.js';
import { colors, fonts } from '../../theme.js';

export default function AdminTextField({
  label,
  value,
  onChangeText,
  placeholder,
  testID,
  focusKey,
  focusedInput,
  onFocusChange,
  multiline = false,
  minHeight,
  autoCapitalize = 'sentences',
  editable = true,
}) {
  const focused = focusedInput === focusKey;
  return (
    <>
      {label ? <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>{label}</T> : null}
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => onFocusChange(focusKey)}
        onBlur={() => onFocusChange('')}
        selectionColor={colors.primary}
        cursorColor={colors.primary}
        placeholderTextColor={colors.muted}
        placeholder={placeholder}
        multiline={multiline}
        autoCapitalize={autoCapitalize}
        editable={editable}
        style={[
          {
            borderWidth: 1,
            borderColor: focused ? colors.primary : colors.border,
            backgroundColor: focused ? '#FFFFFF' : colors.card,
            borderRadius: 14,
            paddingHorizontal: 14,
            paddingVertical: 12,
            color: colors.text,
            fontFamily: fonts.regular,
            fontSize: 15,
            marginTop: 8,
          },
          multiline ? { minHeight, textAlignVertical: 'top' } : null,
        ]}
      />
    </>
  );
}
