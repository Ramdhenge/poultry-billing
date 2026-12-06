import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { FormField } from '../components/FormField';
import { COLORS, sharedStyles } from '../constants/theme';
import { generateAndShareInvoicePdf } from '../services/invoicePdf';
import { recordEntry } from '../storage/database';
import { EntryKind, ProductRow, RateTier } from '../types/billing';
import { formatToday, getTierRate } from '../utils/format';

interface EntryScreenProps {
  kind: EntryKind;
  products: ProductRow[];
  onSaved: () => void;
}

const RATE_TIERS: { key: RateTier; label: string }[] = [
  { key: 'farmer', label: 'Farmer Rate' },
  { key: 'distributor', label: 'Distributor' },
  { key: 'mrp', label: 'MRP' },
];

export function EntryScreen({ kind, products, onSaved }: EntryScreenProps) {
  const [party, setParty] = useState('');
  const [productName, setProductName] = useState('');
  const [rateTier, setRateTier] = useState<RateTier>('farmer');
  const [qty, setQty] = useState('1');
  const [rate, setRate] = useState('0');
  const [gst, setGst] = useState('18');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(formatToday);
  const [poNo, setPoNo] = useState('');
  const [poDate, setPoDate] = useState('');

  const q = Number(qty) || 0;
  const r = Number(rate) || 0;
  const g = Number(gst) || 0;
  const base = q * r;
  const tax = (base * g) / 100;
  const total = base + tax;

  const handleSelectProduct = (item: ProductRow) => {
    setProductName(item.name);
    setRate(String(getTierRate(item, rateTier)));
    setGst(String(item.gst ?? 18));
  };

  const handleTierChange = (tier: RateTier) => {
    setRateTier(tier);
    const selected = products.find((p) => p.name === productName);
    if (selected) {
      setRate(String(getTierRate(selected, tier)));
    }
  };

  const handleSave = () => {
    const selected = products.find((x) => x.name === productName);
    if (!party.trim() || !selected) {
      return Alert.alert('Missing details', 'Enter party and choose an existing product');
    }
    if (q <= 0 || r < 0 || g < 0) {
      return Alert.alert('Invalid amount', 'Check quantity, rate and GST');
    }
    recordEntry({
      kind,
      party: party.trim(),
      productId: selected.id,
      productName,
      qty: q,
      rate: r,
      gst: g,
      total,
      invoiceNo: invoiceNo.trim(),
      invoiceDate: invoiceDate.trim(),
      poNo: poNo.trim(),
      poDate: poDate.trim(),
    });
    setParty('');
    setInvoiceNo('');
    setPoNo('');
    setPoDate('');
    onSaved();
    Alert.alert('Saved', `Entry saved. Total ₹${total.toFixed(2)}`);
  };

  const handlePdf = async () => {
    if (!party.trim() || !productName.trim()) {
      return Alert.alert('Missing details', 'Enter party and product');
    }
    try {
      const uri = await generateAndShareInvoicePdf({
        party,
        product: productName,
        qty: q,
        rate: r,
        gst: g,
        base,
        tax,
        total,
        invoiceNo,
        invoiceDate,
        poNo,
        poDate,
      });
      if (uri) {
        Alert.alert('PDF created', uri);
      }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Unable to generate PDF';
      Alert.alert('PDF error', message);
    }
  };

  return (
    <>
      <Text style={sharedStyles.h1}>{kind === 'SALE' ? 'Sales Invoice' : 'Purchase Entry'}</Text>
      <FormField
        label={kind === 'SALE' ? 'Customer' : 'Supplier'}
        value={party}
        onChangeText={setParty}
      />

      <View style={sharedStyles.twoCol}>
        <View style={styles.flex}>
          <FormField
            label="D.C / Invoice No."
            value={invoiceNo}
            onChangeText={setInvoiceNo}
            placeholder="e.g. 120/ 2026-27"
          />
        </View>
        <View style={styles.flex}>
          <FormField
            label="Dated"
            value={invoiceDate}
            onChangeText={setInvoiceDate}
            placeholder="DD.MM.YYYY"
          />
        </View>
      </View>

      <View style={sharedStyles.twoCol}>
        <View style={styles.flex}>
          <FormField
            label="Purchase Order No."
            value={poNo}
            onChangeText={setPoNo}
            placeholder="Optional"
          />
        </View>
        <View style={styles.flex}>
          <FormField
            label="P.O. Dated"
            value={poDate}
            onChangeText={setPoDate}
            placeholder="DD.MM.YYYY"
          />
        </View>
      </View>

      <Text style={sharedStyles.label}>Rate Tier</Text>
      <View style={[sharedStyles.twoCol, styles.tierRow]}>
        {RATE_TIERS.map((tier) => {
          const active = rateTier === tier.key;
          return (
            <TouchableOpacity
              key={tier.key}
              onPress={() => handleTierChange(tier.key)}
              style={[styles.tierBtn, active && styles.tierBtnActive]}
            >
              <Text style={[styles.tierText, active && styles.tierTextActive]}>{tier.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={sharedStyles.label}>Select product</Text>
      {products.map((p) => {
        const selected = productName === p.name;
        return (
          <TouchableOpacity
            key={p.id}
            onPress={() => handleSelectProduct(p)}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <Text style={styles.optionTitle}>
              {p.name} ({p.unit}) · stock {p.stock}
            </Text>
            <Text style={styles.optionSub}>
              MRP ₹{p.mrp ?? 0} · Dist ₹{p.distributor_rate ?? 0} · Farmer ₹
              {p.farmer_rate ?? p.rate}
            </Text>
          </TouchableOpacity>
        );
      })}

      <FormField
        label="Product name (must match stock master)"
        value={productName}
        onChangeText={setProductName}
      />
      <FormField label="Quantity" value={qty} onChangeText={setQty} keyboardType="decimal-pad" />
      <FormField label="Rate ₹" value={rate} onChangeText={setRate} keyboardType="decimal-pad" />
      <FormField label="GST %" value={gst} onChangeText={setGst} keyboardType="decimal-pad" />

      <View style={sharedStyles.card}>
        <Text>Taxable: ₹{base.toFixed(2)}</Text>
        <Text>GST: ₹{tax.toFixed(2)}</Text>
        <Text style={sharedStyles.h2}>Total: ₹{total.toFixed(2)}</Text>
      </View>

      <AppButton title="Save Entry" onPress={handleSave} active />
      {kind === 'SALE' && <AppButton title="Preview / Share A4 PDF" onPress={handlePdf} />}
      <Text style={styles.note}>
        Prototype only: tax is calculated as a single percentage. Validate GST place of supply,
        CGST/SGST/IGST, HSN, party GSTIN, invoice numbering and statutory fields before issuing
        real tax invoices.
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tierRow: { marginBottom: 12 },
  tierBtn: {
    flex: 1,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  tierBtnActive: { backgroundColor: COLORS.primary },
  tierText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
  tierTextActive: { color: COLORS.surface },
  option: {
    padding: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    marginVertical: 3,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  optionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  optionTitle: { fontWeight: '700', color: COLORS.text },
  optionSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  note: { fontSize: 11, color: COLORS.warningText, marginTop: 12, lineHeight: 17 },
});
