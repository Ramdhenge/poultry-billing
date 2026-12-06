import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { COMPANY } from '../constants/company';
import { sharedStyles } from '../constants/theme';
import { EntryRow, ProductRow } from '../types/billing';

interface HomeScreenProps {
  products: ProductRow[];
  entries: EntryRow[];
}

export function HomeScreen({ products, entries }: HomeScreenProps) {
  const salesTotal = entries
    .filter((x) => x.kind === 'SALE')
    .reduce((sum, x) => sum + x.total, 0);
  const purchaseTotal = entries
    .filter((x) => x.kind === 'PURCHASE')
    .reduce((sum, x) => sum + x.total, 0);

  return (
    <>
      <Text style={sharedStyles.h1}>Dashboard</Text>
      <View style={sharedStyles.card}>
        <Text>Sales recorded: ₹{salesTotal.toFixed(2)}</Text>
        <Text>Purchases recorded: ₹{purchaseTotal.toFixed(2)}</Text>
        <Text>Products: {products.length}</Text>
        <Text>Transactions: {entries.length}</Text>
      </View>

      <View style={sharedStyles.card}>
        <Image
          source={require('../../assets/company-logo.png')}
          style={styles.cardLogo}
          resizeMode="contain"
        />
        <Text style={[sharedStyles.h2, styles.companyName]}>{COMPANY.name}</Text>
        <Text style={styles.companyText}>{COMPANY.addressLine1}</Text>
        <Text style={styles.companyText}>{COMPANY.addressLine2}</Text>
        <Text style={styles.companyText}>Ph. No.: {COMPANY.phone}</Text>
        <Text style={[styles.companyText, styles.gstText]}>GST: {COMPANY.gst}</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  cardLogo: {
    width: 180,
    height: 72,
    alignSelf: 'flex-start',
  },
  companyName: { marginTop: 4, marginBottom: 2 },
  companyText: { color: '#2E3B33', fontSize: 13, lineHeight: 19 },
  gstText: { fontWeight: '700' },
});
