import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { sharedStyles } from '../constants/theme';
import { EntryRow } from '../types/billing';

interface ReportsScreenProps {
  entries: EntryRow[];
}

export function ReportsScreen({ entries }: ReportsScreenProps) {
  return (
    <>
      <Text style={sharedStyles.h1}>Recent Transactions</Text>
      {entries.length === 0 ? (
        <View style={sharedStyles.card}>
          <Text>No sales or purchase entries recorded yet.</Text>
        </View>
      ) : (
        entries.map((x) => (
          <View key={x.id} style={sharedStyles.row}>
            <Text style={styles.details}>
              {x.kind} · {x.product}
              {'\n'}
              {x.party}
              {x.invoice_no ? ` · #${x.invoice_no}` : ''}
              {x.invoice_date ? ` (${x.invoice_date})` : ''}
            </Text>
            <Text style={styles.amount}>₹{x.total.toFixed(2)}</Text>
          </View>
        ))
      )}
    </>
  );
}

const styles = StyleSheet.create({
  details: { flex: 1, paddingRight: 8 },
  amount: { fontWeight: '700' },
});
