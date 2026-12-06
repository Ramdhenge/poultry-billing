import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardTypeOptions,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as SQLite from 'expo-sqlite';
import { COMPANY_LOGO_DATA_URI } from './assets/companyLogoBase64';
import { DEFAULT_PRODUCTS } from './data/products';

const db = SQLite.openDatabaseSync('poultry-billing.db');

const COMPANY = {
  name: 'Vet Prime Pharma Services',
  addressLine1: 'Flat No. D2/1104, Uttam Townscapes, Yerawada,',
  addressLine2: 'Near Serene Hospital, Pune - 411006.',
  address: 'Flat No. D2/1104, Uttam Townscapes, Yerawada, Near Serene Hospital, Pune - 411006.',
  phone: '8668855675',
  gst: '27BMCPS6688H1ZD',
};

type RateTier = 'farmer' | 'distributor' | 'mrp';

interface ProductRow {
  id: number;
  name: string;
  unit: string;
  stock: number;
  rate: number;
  mrp: number | null;
  distributor_rate: number | null;
  farmer_rate: number | null;
  gst: number;
}

interface EntryRow {
  id: number;
  kind: string;
  party: string;
  product: string;
  qty: number;
  rate: number;
  gst: number;
  total: number;
  date: string;
  invoice_no: string | null;
  invoice_date: string | null;
  po_no: string | null;
  po_date: string | null;
}

const formatToday = () => {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mm}.${d.getFullYear()}`;
};

const escHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const getTierRate = (p: ProductRow, tier: RateTier) => {
  if (tier === 'distributor') return p.distributor_rate ?? p.rate ?? 0;
  if (tier === 'mrp') return p.mrp ?? p.rate ?? 0;
  return p.farmer_rate ?? p.rate ?? 0;
};

const ensureColumn = (table: string, column: string, definition: string) => {
  const cols = db.getAllSync<{ name: string }>(`PRAGMA table_info(${table})`).map((c) => c.name);
  if (!cols.includes(column)) {
    db.execSync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
};

const Field = ({
  label,
  value,
  onChangeText,
  kb = 'default',
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  kb?: KeyboardTypeOptions;
  placeholder?: string;
}) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={s.label}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      keyboardType={kb}
      placeholder={placeholder}
      placeholderTextColor="#8B9990"
      style={s.input}
    />
  </View>
);

const Btn = ({
  title,
  onPress,
  active = false,
}: {
  title: string;
  onPress: () => void;
  active?: boolean;
}) => (
  <TouchableOpacity onPress={onPress} style={[s.btn, active && { backgroundColor: '#176B45' }]}>
    <Text style={{ color: active ? 'white' : '#176B45', fontWeight: '700' }}>{title}</Text>
  </TouchableOpacity>
);

export default function App() {
  const [tab, setTab] = useState('Home');
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [rows, setRows] = useState<EntryRow[]>([]);

  const [pname, setPname] = useState('');
  const [unit, setUnit] = useState('PCS');
  const [opening, setOpening] = useState('0');
  const [pmrp, setPmrp] = useState('');
  const [pdist, setPdist] = useState('');
  const [pfarmer, setPfarmer] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editStock, setEditStock] = useState('0');
  const [editMrp, setEditMrp] = useState('0');
  const [editDist, setEditDist] = useState('0');
  const [editFarmer, setEditFarmer] = useState('0');
  const [editGst, setEditGst] = useState('18');

  const [party, setParty] = useState('');
  const [product, setProduct] = useState('');
  const [rateTier, setRateTier] = useState<RateTier>('farmer');
  const [qty, setQty] = useState('1');
  const [rate, setRate] = useState('0');
  const [gst, setGst] = useState('18');
  const [kind, setKind] = useState('SALE');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(formatToday);
  const [poNo, setPoNo] = useState('');
  const [poDate, setPoDate] = useState('');

  useEffect(() => {
    db.execSync(
      'CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT,unit TEXT,stock REAL,rate REAL,gst REAL,mrp REAL,distributor_rate REAL,farmer_rate REAL); ' +
        'CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY AUTOINCREMENT,kind TEXT,party TEXT,product TEXT,qty REAL,rate REAL,gst REAL,total REAL,date TEXT,invoice_no TEXT,invoice_date TEXT,po_no TEXT,po_date TEXT);'
    );
    ensureColumn('products', 'mrp', 'REAL');
    ensureColumn('products', 'distributor_rate', 'REAL');
    ensureColumn('products', 'farmer_rate', 'REAL');
    for (const col of ['invoice_no', 'invoice_date', 'po_no', 'po_date']) {
      ensureColumn('entries', col, 'TEXT');
    }

    db.withTransactionSync(() => {
      const existing = db.getAllSync<{ id: number; name: string; mrp: number | null }>(
        'SELECT id, name, mrp FROM products'
      );
      const byName = new Map(existing.map((item) => [item.name.toLowerCase(), item]));
      for (const item of DEFAULT_PRODUCTS) {
        const match = byName.get(item.name.toLowerCase());
        if (!match) {
          db.runSync(
            'INSERT INTO products(name,unit,stock,rate,gst,mrp,distributor_rate,farmer_rate) VALUES(?,?,?,?,?,?,?,?)',
            [
              item.name,
              item.unit,
              0,
              item.farmerRate,
              item.gst,
              item.mrp,
              item.distributorRate,
              item.farmerRate,
            ]
          );
        } else if (match.mrp == null) {
          db.runSync(
            'UPDATE products SET unit=?, rate=?, mrp=?, distributor_rate=?, farmer_rate=? WHERE id=?',
            [
              item.unit,
              item.farmerRate,
              item.mrp,
              item.distributorRate,
              item.farmerRate,
              match.id,
            ]
          );
        }
      }
    });

    refresh();
  }, []);

  const refresh = () => {
    setProducts(db.getAllSync<ProductRow>('SELECT * FROM products ORDER BY id'));
    setRows(db.getAllSync<EntryRow>('SELECT * FROM entries ORDER BY id DESC'));
  };

  const selectProduct = (p: ProductRow, tier: RateTier = rateTier) => {
    setProduct(p.name);
    setRate(String(getTierRate(p, tier)));
    setGst(String(p.gst ?? 18));
  };

  const changeRateTier = (tier: RateTier) => {
    setRateTier(tier);
    const selected = products.find((p) => p.name === product);
    if (selected) {
      setRate(String(getTierRate(selected, tier)));
    }
  };

  const addProduct = () => {
    if (!pname.trim()) return Alert.alert('Required', 'Enter product name');
    const mrpVal = Number(pmrp) || 0;
    const distVal = Number(pdist) || 0;
    const farmerVal = Number(pfarmer) || 0;
    db.runSync(
      'INSERT INTO products(name,unit,stock,rate,gst,mrp,distributor_rate,farmer_rate) VALUES(?,?,?,?,?,?,?,?)',
      [pname.trim(), unit.trim() || 'PCS', Number(opening) || 0, farmerVal, 18, mrpVal, distVal, farmerVal]
    );
    setPname('');
    setOpening('0');
    setPmrp('');
    setPdist('');
    setPfarmer('');
    refresh();
  };

  const startEditProduct = (p: ProductRow) => {
    setEditingId(p.id);
    setEditName(p.name);
    setEditUnit(p.unit);
    setEditStock(String(p.stock ?? 0));
    setEditMrp(String(p.mrp ?? 0));
    setEditDist(String(p.distributor_rate ?? 0));
    setEditFarmer(String(p.farmer_rate ?? p.rate ?? 0));
    setEditGst(String(p.gst ?? 18));
  };

  const saveEditProduct = (oldName: string) => {
    const trimmedName = editName.trim();
    if (!trimmedName) return Alert.alert('Required', 'Enter product name');
    const stockVal = Number(editStock);
    const mrpVal = Number(editMrp);
    const distVal = Number(editDist);
    const farmerVal = Number(editFarmer);
    const gstVal = Number(editGst);
    if ([stockVal, mrpVal, distVal, farmerVal, gstVal].some((v) => Number.isNaN(v))) {
      return Alert.alert('Invalid number', 'Please enter valid numbers for stock, rates, and GST');
    }
    db.runSync(
      'UPDATE products SET name=?, unit=?, stock=?, rate=?, gst=?, mrp=?, distributor_rate=?, farmer_rate=? WHERE id=?',
      [
        trimmedName,
        editUnit.trim() || 'PCS',
        stockVal,
        farmerVal,
        gstVal,
        mrpVal,
        distVal,
        farmerVal,
        editingId,
      ]
    );
    if (product === oldName) {
      setProduct(trimmedName);
    }
    setEditingId(null);
    refresh();
    Alert.alert('Updated', `${trimmedName} updated`);
  };

  const deleteProduct = (p: ProductRow) => {
    Alert.alert('Delete product', `Remove "${p.name}" from stock master?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          db.runSync('DELETE FROM products WHERE id=?', [p.id]);
          if (editingId === p.id) setEditingId(null);
          if (product === p.name) setProduct('');
          refresh();
        },
      },
    ]);
  };

  const q = Number(qty) || 0;
  const r = Number(rate) || 0;
  const g = Number(gst) || 0;
  const base = q * r;
  const tax = (base * g) / 100;
  const total = base + tax;

  const save = () => {
    const p = products.find((x) => x.name === product);
    if (!party.trim() || !p) {
      return Alert.alert('Missing details', 'Enter party and choose an existing product');
    }
    if (q <= 0 || r < 0 || g < 0) {
      return Alert.alert('Invalid amount', 'Check quantity, rate and GST');
    }
    db.withTransactionSync(() => {
      db.runSync(
        'INSERT INTO entries(kind,party,product,qty,rate,gst,total,date,invoice_no,invoice_date,po_no,po_date) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
        [
          kind,
          party.trim(),
          product,
          q,
          r,
          g,
          total,
          new Date().toISOString(),
          invoiceNo.trim(),
          invoiceDate.trim(),
          poNo.trim(),
          poDate.trim(),
        ]
      );
      db.runSync('UPDATE products SET stock=stock+? WHERE id=?', [
        kind === 'PURCHASE' ? q : -q,
        p.id,
      ]);
    });
    setParty('');
    setInvoiceNo('');
    setPoNo('');
    setPoDate('');
    refresh();
    Alert.alert('Saved', `Entry saved. Total ₹${total.toFixed(2)}`);
  };

  const pdf = async () => {
    if (!party.trim() || !product.trim()) {
      return Alert.alert('Missing details', 'Enter party and product');
    }
    try {
      const html = `<html>
        <body style="font-family:Arial,sans-serif;padding:28px;color:#18251D">
          <table width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;border:1px solid #B9C7BD">
            <tr>
              <td width="56%" valign="top" style="border-right:1px solid #B9C7BD;padding:12px">
                <img src="${COMPANY_LOGO_DATA_URI}" style="height:56px;max-width:220px;object-fit:contain;margin-bottom:6px" /><br/>
                <strong style="font-size:16px">${escHtml(COMPANY.name)}</strong><br/>
                <span style="font-size:12px;line-height:1.5">
                  ${escHtml(COMPANY.addressLine1)}<br/>
                  ${escHtml(COMPANY.addressLine2)}<br/>
                  Ph. No.: ${escHtml(COMPANY.phone)}<br/>
                  <strong>GST: ${escHtml(COMPANY.gst)}</strong>
                </span>
              </td>
              <td width="44%" valign="top" style="padding:0">
                <table width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:12px">
                  <tr>
                    <td style="border-bottom:1px solid #B9C7BD;border-right:1px solid #B9C7BD">
                      <div style="color:#45534A;font-size:11px">D.C / Invoice No.</div>
                      <strong>${escHtml(invoiceNo.trim() || '-')}</strong>
                    </td>
                    <td style="border-bottom:1px solid #B9C7BD">
                      <div style="color:#45534A;font-size:11px">Dated:</div>
                      <strong>${escHtml(invoiceDate.trim() || formatToday())}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-right:1px solid #B9C7BD">
                      <div style="color:#45534A;font-size:11px">Purchase Order No.</div>
                      <strong>${escHtml(poNo.trim() || '-')}</strong>
                    </td>
                    <td>
                      <div style="color:#45534A;font-size:11px">Dated:</div>
                      <strong>${escHtml(poDate.trim() || '-')}</strong>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
          <h2 style="text-align:center;margin:18px 0 10px">TAX INVOICE</h2>
          <p style="font-size:13px"><strong>Party:</strong> ${escHtml(party.trim())}</p>
          <table width="100%" border="1" cellpadding="8" style="border-collapse:collapse;border-color:#B9C7BD;font-size:13px">
            <tr style="background:#F5F7F5">
              <th align="left">Product</th>
              <th align="right">Qty</th>
              <th align="right">Rate</th>
              <th align="right">GST</th>
              <th align="right">Total</th>
            </tr>
            <tr>
              <td>${escHtml(product)}</td>
              <td align="right">${q}</td>
              <td align="right">₹${r.toFixed(2)}</td>
              <td align="right">${g}%</td>
              <td align="right">₹${total.toFixed(2)}</td>
            </tr>
          </table>
          <h3 style="text-align:right;margin-top:16px">
            Taxable: ₹${base.toFixed(2)}<br/>
            GST: ₹${tax.toFixed(2)}<br/>
            Grand Total: ₹${total.toFixed(2)}
          </h3>
        </body>
      </html>`;
      const f = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(f.uri);
      } else {
        Alert.alert('PDF created', f.uri);
      }
    } catch (e: any) {
      Alert.alert('PDF error', e?.message || 'Unable to generate PDF');
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Image source={require('./assets/company-logo.png')} style={s.logo} resizeMode="contain" />
        <View style={{ flex: 1 }}>
          <Text style={s.brand}>Poultry Billing</Text>
          <Text style={{ color: 'white', fontSize: 12 }}>{COMPANY.name}</Text>
        </View>
      </View>

      <View style={s.nav}>
        {['Home', 'Sales', 'Purchase', 'Stock', 'Reports'].map((x) => (
          <TouchableOpacity
            key={x}
            onPress={() => {
              setTab(x);
              if (x === 'Sales') setKind('SALE');
              if (x === 'Purchase') setKind('PURCHASE');
            }}
            style={{ padding: 10, borderBottomWidth: tab === x ? 3 : 0, borderColor: '#176B45' }}
          >
            <Text style={{ fontWeight: tab === x ? '700' : '400', color: '#18251D' }}>{x}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        {tab === 'Home' && (
          <>
            <Text style={s.h1}>Dashboard</Text>
            <View style={s.card}>
              <Text>
                Sales recorded: ₹
                {rows
                  .filter((x) => x.kind === 'SALE')
                  .reduce((a, x) => a + x.total, 0)
                  .toFixed(2)}
              </Text>
              <Text>
                Purchases recorded: ₹
                {rows
                  .filter((x) => x.kind === 'PURCHASE')
                  .reduce((a, x) => a + x.total, 0)
                  .toFixed(2)}
              </Text>
              <Text>Products: {products.length}</Text>
              <Text>Transactions: {rows.length}</Text>
            </View>

            <View style={s.card}>
              <Image
                source={require('./assets/company-logo.png')}
                style={s.cardLogo}
                resizeMode="contain"
              />
              <Text style={[s.h2, { marginTop: 4, marginBottom: 2 }]}>{COMPANY.name}</Text>
              <Text style={s.companyText}>{COMPANY.addressLine1}</Text>
              <Text style={s.companyText}>{COMPANY.addressLine2}</Text>
              <Text style={s.companyText}>Ph. No.: {COMPANY.phone}</Text>
              <Text style={[s.companyText, { fontWeight: '700' }]}>GST: {COMPANY.gst}</Text>
            </View>
          </>
        )}

        {(tab === 'Sales' || tab === 'Purchase') && (
          <>
            <Text style={s.h1}>{tab === 'Sales' ? 'Sales Invoice' : 'Purchase Entry'}</Text>
            <Field
              label={tab === 'Sales' ? 'Customer' : 'Supplier'}
              value={party}
              onChangeText={setParty}
            />
            <View style={s.twoCol}>
              <View style={{ flex: 1 }}>
                <Field
                  label="D.C / Invoice No."
                  value={invoiceNo}
                  onChangeText={setInvoiceNo}
                  placeholder="e.g. 120/ 2026-27"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Field
                  label="Dated"
                  value={invoiceDate}
                  onChangeText={setInvoiceDate}
                  placeholder="DD.MM.YYYY"
                />
              </View>
            </View>
            <View style={s.twoCol}>
              <View style={{ flex: 1 }}>
                <Field
                  label="Purchase Order No."
                  value={poNo}
                  onChangeText={setPoNo}
                  placeholder="Optional"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Field
                  label="P.O. Dated"
                  value={poDate}
                  onChangeText={setPoDate}
                  placeholder="DD.MM.YYYY"
                />
              </View>
            </View>

            <Text style={s.label}>Rate Tier</Text>
            <View style={[s.twoCol, { marginBottom: 12 }]}>
              {(
                [
                  { key: 'farmer', label: 'Farmer Rate' },
                  { key: 'distributor', label: 'Distributor' },
                  { key: 'mrp', label: 'MRP' },
                ] as { key: RateTier; label: string }[]
              ).map((tier) => {
                const active = rateTier === tier.key;
                return (
                  <TouchableOpacity
                    key={tier.key}
                    onPress={() => changeRateTier(tier.key)}
                    style={[s.tierBtn, active && s.tierBtnActive]}
                  >
                    <Text style={{ color: active ? 'white' : '#176B45', fontWeight: '700', fontSize: 12 }}>
                      {tier.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={s.label}>Select product</Text>
            {products.map((p) => {
              const selected = product === p.name;
              return (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => selectProduct(p)}
                  style={[s.option, selected && s.optionSelected]}
                >
                  <Text style={{ fontWeight: '700', color: '#18251D' }}>
                    {p.name} ({p.unit}) · stock {p.stock}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#45534A', marginTop: 2 }}>
                    MRP ₹{p.mrp ?? 0} · Dist ₹{p.distributor_rate ?? 0} · Farmer ₹{p.farmer_rate ?? p.rate}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <Field
              label="Product name (must match stock master)"
              value={product}
              onChangeText={setProduct}
            />
            <Field label="Quantity" value={qty} onChangeText={setQty} kb="decimal-pad" />
            <Field label="Rate ₹" value={rate} onChangeText={setRate} kb="decimal-pad" />
            <Field label="GST %" value={gst} onChangeText={setGst} kb="decimal-pad" />
            <View style={s.card}>
              <Text>Taxable: ₹{base.toFixed(2)}</Text>
              <Text>GST: ₹{tax.toFixed(2)}</Text>
              <Text style={s.h2}>Total: ₹{total.toFixed(2)}</Text>
            </View>
            <Btn title="Save Entry" onPress={save} active />
            {tab === 'Sales' && <Btn title="Preview / Share A4 PDF" onPress={pdf} />}
            <Text style={s.note}>
              Prototype only: tax is calculated as a single percentage. Validate GST place of
              supply, CGST/SGST/IGST, HSN, party GSTIN, invoice numbering and statutory fields
              before issuing real tax invoices.
            </Text>
          </>
        )}

        {tab === 'Stock' && (
          <>
            <Text style={s.h1}>Product & Stock</Text>
            <Field label="Product name" value={pname} onChangeText={setPname} />
            <View style={s.twoCol}>
              <View style={{ flex: 1 }}>
                <Field label="Pack / Unit (e.g. 1 Ltr, 500 Gm)" value={unit} onChangeText={setUnit} />
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Opening stock" value={opening} onChangeText={setOpening} kb="decimal-pad" />
              </View>
            </View>
            <View style={s.twoCol}>
              <View style={{ flex: 1 }}>
                <Field label="MRP ₹" value={pmrp} onChangeText={setPmrp} kb="decimal-pad" placeholder="0" />
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Distributor ₹" value={pdist} onChangeText={setPdist} kb="decimal-pad" placeholder="0" />
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Farmer ₹" value={pfarmer} onChangeText={setPfarmer} kb="decimal-pad" placeholder="0" />
              </View>
            </View>
            <Btn title="Add Product" onPress={addProduct} active />
            <Text style={s.h2}>Product Catalog & Current Stock ({products.length})</Text>
            {products.map((p) =>
              editingId === p.id ? (
                <View key={p.id} style={s.editCard}>
                  <Text style={[s.h2, { marginTop: 0 }]}>Edit Product</Text>
                  <Field label="Product name" value={editName} onChangeText={setEditName} />
                  <View style={s.twoCol}>
                    <View style={{ flex: 1 }}>
                      <Field label="Pack / Unit" value={editUnit} onChangeText={setEditUnit} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Field
                        label="Stock"
                        value={editStock}
                        onChangeText={setEditStock}
                        kb="decimal-pad"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Field
                        label="GST %"
                        value={editGst}
                        onChangeText={setEditGst}
                        kb="decimal-pad"
                      />
                    </View>
                  </View>
                  <View style={s.twoCol}>
                    <View style={{ flex: 1 }}>
                      <Field
                        label="MRP ₹"
                        value={editMrp}
                        onChangeText={setEditMrp}
                        kb="decimal-pad"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Field
                        label="Distributor ₹"
                        value={editDist}
                        onChangeText={setEditDist}
                        kb="decimal-pad"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Field
                        label="Farmer ₹"
                        value={editFarmer}
                        onChangeText={setEditFarmer}
                        kb="decimal-pad"
                      />
                    </View>
                  </View>
                  <View style={s.twoCol}>
                    <View style={{ flex: 1 }}>
                      <Btn title="Save Changes" onPress={() => saveEditProduct(p.name)} active />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Btn title="Cancel" onPress={() => setEditingId(null)} />
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => deleteProduct(p)} style={s.deleteBtn}>
                    <Text style={{ color: '#B3261E', fontWeight: '700' }}>Delete Product</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View key={p.id} style={s.row}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={{ fontWeight: '700', color: '#18251D' }}>
                      {p.name} ({p.unit})
                    </Text>
                    <Text style={{ fontSize: 12, color: '#45534A', marginTop: 2 }}>
                      MRP ₹{p.mrp ?? 0} · Dist ₹{p.distributor_rate ?? 0} · Farmer ₹
                      {p.farmer_rate ?? p.rate} · GST {p.gst ?? 18}%
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 6 }}>
                    <Text style={{ fontWeight: '700', color: '#176B45' }}>Stock: {p.stock}</Text>
                    <TouchableOpacity onPress={() => startEditProduct(p)} style={s.editChip}>
                      <Text style={{ color: '#176B45', fontWeight: '700', fontSize: 12 }}>Edit</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )
            )}
          </>
        )}

        {tab === 'Reports' && (
          <>
            <Text style={s.h1}>Recent Transactions</Text>
            {rows.map((x) => (
              <View key={x.id} style={s.row}>
                <Text style={{ flex: 1, paddingRight: 8 }}>
                  {x.kind} · {x.product}
                  {'\n'}
                  {x.party}
                  {x.invoice_no ? ` · #${x.invoice_no}` : ''}
                  {x.invoice_date ? ` (${x.invoice_date})` : ''}
                </Text>
                <Text style={{ fontWeight: '700' }}>₹{x.total.toFixed(2)}</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F5F7F5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0,
  },
  header: {
    backgroundColor: '#176B45',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 124,
    height: 50,
    backgroundColor: 'white',
    borderRadius: 7,
    paddingHorizontal: 4,
  },
  cardLogo: {
    width: 180,
    height: 72,
    alignSelf: 'flex-start',
  },
  brand: { color: 'white', fontSize: 20, fontWeight: '800' },
  nav: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'white' },
  h1: { fontSize: 23, fontWeight: '800', marginBottom: 14, color: '#18251D' },
  h2: { fontSize: 17, fontWeight: '800', marginTop: 15, marginBottom: 8 },
  label: { fontSize: 12, fontWeight: '700', marginBottom: 5, color: '#45534A' },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D6E0D8',
    borderRadius: 8,
    padding: 11,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  tierBtn: {
    flex: 1,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: '#176B45',
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  tierBtnActive: {
    backgroundColor: '#176B45',
  },
  btn: {
    padding: 13,
    borderWidth: 1,
    borderColor: '#176B45',
    borderRadius: 9,
    alignItems: 'center',
    marginVertical: 6,
    backgroundColor: 'white',
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginVertical: 8,
    gap: 6,
  },
  companyText: { color: '#2E3B33', fontSize: 13, lineHeight: 19 },
  option: {
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 8,
    marginVertical: 3,
    borderWidth: 1,
    borderColor: '#E5ECE7',
  },
  optionSelected: {
    borderColor: '#176B45',
    backgroundColor: '#EDF6F0',
  },
  row: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#176B45',
    backgroundColor: '#EDF6F0',
  },
  editCard: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    marginVertical: 6,
    borderWidth: 1.5,
    borderColor: '#176B45',
  },
  deleteBtn: {
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: 2,
  },
  note: { fontSize: 11, color: '#795D3B', marginTop: 12, lineHeight: 17 },
});
