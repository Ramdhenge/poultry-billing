import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { FormField } from '../components/FormField';
import { COLORS, sharedStyles } from '../constants/theme';
import { insertProduct, removeProduct, updateProduct } from '../storage/database';
import { ProductRow } from '../types/billing';

interface StockScreenProps {
  products: ProductRow[];
  onChanged: () => void;
}

export function StockScreen({ products, onChanged }: StockScreenProps) {
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('PCS');
  const [opening, setOpening] = useState('0');
  const [mrp, setMrp] = useState('');
  const [distRate, setDistRate] = useState('');
  const [farmerRate, setFarmerRate] = useState('');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editStock, setEditStock] = useState('0');
  const [editMrp, setEditMrp] = useState('0');
  const [editDist, setEditDist] = useState('0');
  const [editFarmer, setEditFarmer] = useState('0');
  const [editGst, setEditGst] = useState('18');

  const handleAdd = () => {
    if (!name.trim()) return Alert.alert('Required', 'Enter product name');
    insertProduct({
      name: name.trim(),
      unit: unit.trim() || 'PCS',
      stock: Number(opening) || 0,
      mrp: Number(mrp) || 0,
      distributorRate: Number(distRate) || 0,
      farmerRate: Number(farmerRate) || 0,
      gst: 18,
    });
    setName('');
    setOpening('0');
    setMrp('');
    setDistRate('');
    setFarmerRate('');
    onChanged();
  };

  const startEdit = (p: ProductRow) => {
    setEditingId(p.id);
    setEditName(p.name);
    setEditUnit(p.unit);
    setEditStock(String(p.stock ?? 0));
    setEditMrp(String(p.mrp ?? 0));
    setEditDist(String(p.distributor_rate ?? 0));
    setEditFarmer(String(p.farmer_rate ?? p.rate ?? 0));
    setEditGst(String(p.gst ?? 18));
  };

  const handleSaveEdit = (id: number) => {
    const trimmedName = editName.trim();
    if (!trimmedName) return Alert.alert('Required', 'Enter product name');

    const stockVal = Number(editStock);
    const mrpVal = Number(editMrp);
    const distVal = Number(editDist);
    const farmerVal = Number(editFarmer);
    const gstVal = Number(editGst);

    if ([stockVal, mrpVal, distVal, farmerVal, gstVal].some((v) => Number.isNaN(v))) {
      return Alert.alert(
        'Invalid number',
        'Please enter valid numbers for stock, rates, and GST'
      );
    }

    updateProduct(id, {
      name: trimmedName,
      unit: editUnit.trim() || 'PCS',
      stock: stockVal,
      mrp: mrpVal,
      distributorRate: distVal,
      farmerRate: farmerVal,
      gst: gstVal,
    });
    setEditingId(null);
    onChanged();
    Alert.alert('Updated', `${trimmedName} updated`);
  };

  const handleDelete = (p: ProductRow) => {
    Alert.alert('Delete product', `Remove "${p.name}" from stock master?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeProduct(p.id);
          if (editingId === p.id) setEditingId(null);
          onChanged();
        },
      },
    ]);
  };

  return (
    <>
      <Text style={sharedStyles.h1}>Product & Stock</Text>
      <FormField label="Product name" value={name} onChangeText={setName} />
      <View style={sharedStyles.twoCol}>
        <View style={styles.flex}>
          <FormField label="Pack / Unit (e.g. 1 Ltr, 500 Gm)" value={unit} onChangeText={setUnit} />
        </View>
        <View style={styles.flex}>
          <FormField
            label="Opening stock"
            value={opening}
            onChangeText={setOpening}
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <View style={sharedStyles.twoCol}>
        <View style={styles.flex}>
          <FormField
            label="MRP ₹"
            value={mrp}
            onChangeText={setMrp}
            keyboardType="decimal-pad"
            placeholder="0"
          />
        </View>
        <View style={styles.flex}>
          <FormField
            label="Distributor ₹"
            value={distRate}
            onChangeText={setDistRate}
            keyboardType="decimal-pad"
            placeholder="0"
          />
        </View>
        <View style={styles.flex}>
          <FormField
            label="Farmer ₹"
            value={farmerRate}
            onChangeText={setFarmerRate}
            keyboardType="decimal-pad"
            placeholder="0"
          />
        </View>
      </View>

      <AppButton title="Add Product" onPress={handleAdd} active />

      <Text style={sharedStyles.h2}>Product Catalog & Current Stock ({products.length})</Text>
      {products.map((p) =>
        editingId === p.id ? (
          <View key={p.id} style={styles.editCard}>
            <Text style={[sharedStyles.h2, styles.editTitle]}>Edit Product</Text>
            <FormField label="Product name" value={editName} onChangeText={setEditName} />
            <View style={sharedStyles.twoCol}>
              <View style={styles.flex}>
                <FormField label="Pack / Unit" value={editUnit} onChangeText={setEditUnit} />
              </View>
              <View style={styles.flex}>
                <FormField
                  label="Stock"
                  value={editStock}
                  onChangeText={setEditStock}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.flex}>
                <FormField
                  label="GST %"
                  value={editGst}
                  onChangeText={setEditGst}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
            <View style={sharedStyles.twoCol}>
              <View style={styles.flex}>
                <FormField
                  label="MRP ₹"
                  value={editMrp}
                  onChangeText={setEditMrp}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.flex}>
                <FormField
                  label="Distributor ₹"
                  value={editDist}
                  onChangeText={setEditDist}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.flex}>
                <FormField
                  label="Farmer ₹"
                  value={editFarmer}
                  onChangeText={setEditFarmer}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
            <View style={sharedStyles.twoCol}>
              <View style={styles.flex}>
                <AppButton title="Save Changes" onPress={() => handleSaveEdit(p.id)} active />
              </View>
              <View style={styles.flex}>
                <AppButton title="Cancel" onPress={() => setEditingId(null)} />
              </View>
            </View>
            <TouchableOpacity onPress={() => handleDelete(p)} style={styles.deleteBtn}>
              <Text style={styles.deleteText}>Delete Product</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View key={p.id} style={sharedStyles.row}>
            <View style={styles.rowInfo}>
              <Text style={styles.rowTitle}>
                {p.name} ({p.unit})
              </Text>
              <Text style={styles.rowSub}>
                MRP ₹{p.mrp ?? 0} · Dist ₹{p.distributor_rate ?? 0} · Farmer ₹
                {p.farmer_rate ?? p.rate} · GST {p.gst ?? 18}%
              </Text>
            </View>
            <View style={styles.rowActions}>
              <Text style={styles.stockText}>Stock: {p.stock}</Text>
              <TouchableOpacity onPress={() => startEdit(p)} style={styles.editChip}>
                <Text style={styles.editChipText}>Edit</Text>
              </TouchableOpacity>
            </View>
          </View>
        )
      )}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  editCard: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 10,
    marginVertical: 6,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  editTitle: { marginTop: 0 },
  deleteBtn: {
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: 2,
  },
  deleteText: { color: COLORS.danger, fontWeight: '700' },
  rowInfo: { flex: 1, paddingRight: 8 },
  rowTitle: { fontWeight: '700', color: COLORS.text },
  rowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  rowActions: { alignItems: 'flex-end', gap: 6 },
  stockText: { fontWeight: '700', color: COLORS.primary },
  editChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  editChipText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
});
