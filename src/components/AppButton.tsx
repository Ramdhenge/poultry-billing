import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  active?: boolean;
}

export function AppButton({ title, onPress, active = false }: AppButtonProps) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.btn, active && styles.btnActive]}>
      <Text style={[styles.text, active && styles.textActive]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 9,
    alignItems: 'center',
    marginVertical: 6,
    backgroundColor: COLORS.surface,
  },
  btnActive: {
    backgroundColor: COLORS.primary,
  },
  text: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  textActive: {
    color: COLORS.surface,
  },
});
