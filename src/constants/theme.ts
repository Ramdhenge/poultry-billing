import { StyleSheet } from 'react-native';

export const COLORS = {
  primary: '#176B45',
  primaryLight: '#EDF6F0',
  background: '#F5F7F5',
  surface: '#FFFFFF',
  text: '#18251D',
  textMuted: '#45534A',
  placeholder: '#8B9990',
  border: '#D6E0D8',
  borderSubtle: '#E5ECE7',
  warningText: '#795D3B',
  danger: '#B3261E',
} as const;

export const sharedStyles = StyleSheet.create({
  h1: { fontSize: 23, fontWeight: '800', marginBottom: 14, color: COLORS.text },
  h2: { fontSize: 17, fontWeight: '800', marginTop: 15, marginBottom: 8, color: COLORS.text },
  label: { fontSize: 12, fontWeight: '700', marginBottom: 5, color: COLORS.textMuted },
  twoCol: { flexDirection: 'row', gap: 10 },
  card: {
    backgroundColor: COLORS.surface,
    padding: 15,
    borderRadius: 10,
    marginVertical: 8,
    gap: 6,
  },
  row: {
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
