import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  Alert,
} from "react-native";
import * as SQLite from "expo-sqlite";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

const db = SQLite.openDatabaseSync("poultry-billing.db");
const C = {
  name: "Vet Prime Pharma Services",
  gst: "27BMCPS6688H1ZD",
  address:
    "Flat No D2/1104, Uttam Townscapes, Near Serene Hospital, Pune- 411006",
};
export default function App() {
  const [tab, setTab] = useState("Home"),
    [products, setProducts] = useState<any[]>([]),
    [rows, setRows] = useState<any[]>([]);
  const [pname, setPname] = useState(""),
    [unit, setUnit] = useState("PCS"),
    [opening, setOpening] = useState("0");
  const [party, setParty] = useState(""),
    [product, setProduct] = useState(""),
    [qty, setQty] = useState("1"),
    [rate, setRate] = useState("0"),
    [gst, setGst] = useState("18");
  const [kind, setKind] = useState("SALE");
  useEffect(() => {
    db.execSync(
      "CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT,unit TEXT,stock REAL,rate REAL,gst REAL); CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY AUTOINCREMENT,kind TEXT,party TEXT,product TEXT,qty REAL,rate REAL,gst REAL,total REAL,date TEXT);",
    );
    refresh();
  }, []);
  const refresh = () => {
    setProducts(db.getAllSync("SELECT * FROM products ORDER BY name"));
    setRows(db.getAllSync("SELECT * FROM entries ORDER BY id DESC"));
  };
  const addProduct = () => {
    if (!pname.trim()) return Alert.alert("Required", "Enter product name");
    db.runSync(
      "INSERT INTO products(name,unit,stock,rate,gst) VALUES(?,?,?,?,?)",
      [pname.trim(), unit, Number(opening) || 0, 0, 18],
    );
    setPname("");
    setOpening("0");
    refresh();
  };
  const q = Number(qty) || 0,
    r = Number(rate) || 0,
    g = Number(gst) || 0,
    base = q * r,
    tax = (base * g) / 100,
    total = base + tax;
  const save = () => {
    const p = products.find((x) => x.name === product);
    if (!party.trim() || !p)
      return Alert.alert(
        "Missing details",
        "Enter party and choose an existing product",
      );
    if (q <= 0 || r < 0 || g < 0)
      return Alert.alert("Invalid amount", "Check quantity, rate and GST");
    db.withTransactionSync(() => {
      db.runSync(
        "INSERT INTO entries(kind,party,product,qty,rate,gst,total,date) VALUES(?,?,?,?,?,?,?,?)",
        [kind, party, product, q, r, g, total, new Date().toISOString()],
      );
      db.runSync("UPDATE products SET stock=stock+? WHERE id=?", [
        kind === "PURCHASE" ? q : -q,
        p.id,
      ]);
    });
    setParty("");
    refresh();
    Alert.alert("Saved", `Entry saved. Total ₹${total.toFixed(2)}`);
  };
  const pdf = async () => {
    if (!party || !product)
      return Alert.alert("Missing details", "Enter party and product");
    const html = `<html><body style="font-family:Arial;padding:28px"><h2>${C.name}</h2><p>${C.address}<br/>GSTIN: ${C.gst}</p><h2 style="text-align:center">TAX INVOICE</h2><hr/><p>Party: ${party}</p><table width="100%" border="1" cellpadding="8"><tr><th>Product</th><th>Qty</th><th>Rate</th><th>GST</th><th>Total</th></tr><tr><td>${product}</td><td>${q}</td><td>${r}</td><td>${g}%</td><td>₹${total.toFixed(2)}</td></tr></table><h3 style="text-align:right">Taxable ₹${base.toFixed(2)}<br/>GST ₹${tax.toFixed(2)}<br/>Grand Total ₹${total.toFixed(2)}</h3></body></html>`;
    const f = await Print.printToFileAsync({ html });
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(f.uri);
  };
  const Field = ({ label, value, onChangeText, kb = "default" }: any) => (
    <View style={{ marginBottom: 12 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={kb}
        style={s.input}
      />
    </View>
  );
  const Btn = ({ title, onPress, active = false }: any) => (
    <TouchableOpacity
      onPress={onPress}
      style={[s.btn, active && { backgroundColor: "#176B45" }]}
    >
      <Text style={{ color: active ? "white" : "#176B45", fontWeight: "700" }}>
        {title}
      </Text>
    </TouchableOpacity>
  );
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Image source={require("./assets/company-logo.png")} style={s.logo} />
        <View>
          <Text style={s.brand}>Poultry Billing</Text>
          <Text style={{ color: "white", fontSize: 12 }}>{C.name}</Text>
        </View>
      </View>
      <View style={s.nav}>
        {["Home", "Sales", "Purchase", "Stock", "Reports"].map((x) => (
          <TouchableOpacity
            key={x}
            onPress={() => {
              setTab(x);
              if (x === "Sales") setKind("SALE");
              if (x === "Purchase") setKind("PURCHASE");
            }}
            style={{
              padding: 10,
              borderBottomWidth: tab === x ? 3 : 0,
              borderColor: "#176B45",
            }}
          >
            <Text>{x}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {tab === "Home" && (
          <>
            <Text style={s.h1}>Dashboard</Text>
            <View style={s.card}>
              <Text>
                Sales recorded: ₹
                {rows
                  .filter((x) => x.kind === "SALE")
                  .reduce((a, x) => a + x.total, 0)
                  .toFixed(2)}
              </Text>
              <Text>
                Purchases recorded: ₹
                {rows
                  .filter((x) => x.kind === "PURCHASE")
                  .reduce((a, x) => a + x.total, 0)
                  .toFixed(2)}
              </Text>
              <Text>Products: {products.length}</Text>
              <Text>Transactions: {rows.length}</Text>
            </View>
            <Text style={s.h2}>{C.name}</Text>
            <Text>
              {C.gst}
              {"\\n"}
              {C.address}
            </Text>
          </>
        )}
        {(tab === "Sales" || tab === "Purchase") && (
          <>
            <Text style={s.h1}>
              {tab === "Sales" ? "Sales Invoice" : "Purchase Entry"}
            </Text>
            <Field
              label={tab === "Sales" ? "Customer" : "Supplier"}
              value={party}
              onChangeText={setParty}
            />
            <Text style={s.label}>Select product</Text>
            {products.map((p) => (
              <TouchableOpacity
                key={p.id}
                onPress={() => {
                  setProduct(p.name);
                  setRate(String(p.rate || 0));
                  setGst(String(p.gst || 18));
                }}
                style={s.option}
              >
                <Text>
                  {p.name} · stock {p.stock} {p.unit}
                </Text>
              </TouchableOpacity>
            ))}
            <Field
              label="Product name (must match stock master)"
              value={product}
              onChangeText={setProduct}
            />
            <Field
              label="Quantity"
              value={qty}
              onChangeText={setQty}
              kb="decimal-pad"
            />
            <Field
              label="Rate ₹"
              value={rate}
              onChangeText={setRate}
              kb="decimal-pad"
            />
            <Field
              label="GST %"
              value={gst}
              onChangeText={setGst}
              kb="decimal-pad"
            />
            <View style={s.card}>
              <Text>Taxable: ₹{base.toFixed(2)}</Text>
              <Text>GST: ₹{tax.toFixed(2)}</Text>
              <Text style={s.h2}>Total: ₹{total.toFixed(2)}</Text>
            </View>
            <Btn title="Save Entry" onPress={save} active />
            {tab === "Sales" && (
              <Btn title="Preview / Share A4 PDF" onPress={pdf} />
            )}
            <Text style={s.note}>
              Prototype only: tax is calculated as a single percentage. Validate
              GST place of supply, CGST/SGST/IGST, HSN, party GSTIN, invoice
              numbering and statutory fields before issuing real tax invoices.
            </Text>
          </>
        )}
        {tab === "Stock" && (
          <>
            <Text style={s.h1}>Product & Stock</Text>
            <Field label="Product name" value={pname} onChangeText={setPname} />
            <Field
              label="Unit (KG, LTR, PCS, BOX)"
              value={unit}
              onChangeText={setUnit}
            />
            <Field
              label="Opening stock"
              value={opening}
              onChangeText={setOpening}
              kb="decimal-pad"
            />
            <Btn title="Add Product" onPress={addProduct} active />
            <Text style={s.h2}>Current Stock</Text>
            {products.map((p) => (
              <View key={p.id} style={s.row}>
                <Text>{p.name}</Text>
                <Text>
                  {p.stock} {p.unit}
                </Text>
              </View>
            ))}
          </>
        )}
        {tab === "Reports" && (
          <>
            <Text style={s.h1}>Recent Transactions</Text>
            {rows.map((x) => (
              <View key={x.id} style={s.row}>
                <Text>
                  {x.kind} · {x.product}
                  {"\\n"}
                  {x.party}
                </Text>
                <Text>₹{x.total.toFixed(2)}</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F7F5" },
  header: {
    backgroundColor: "#176B45",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logo: { width: 65, height: 55, backgroundColor: "white", borderRadius: 7 },
  brand: { color: "white", fontSize: 20, fontWeight: "800" },
  nav: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "white",
  },
  h1: { fontSize: 23, fontWeight: "800", marginBottom: 14, color: "#18251D" },
  h2: { fontSize: 17, fontWeight: "800", marginTop: 15, marginBottom: 8 },
  label: { fontSize: 12, fontWeight: "700", marginBottom: 5, color: "#45534A" },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#D6E0D8",
    borderRadius: 8,
    padding: 11,
  },
  btn: {
    padding: 13,
    borderWidth: 1,
    borderColor: "#176B45",
    borderRadius: 9,
    alignItems: "center",
    marginVertical: 6,
    backgroundColor: "white",
  },
  card: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginVertical: 8,
    gap: 8,
  },
  option: {
    padding: 10,
    backgroundColor: "white",
    borderRadius: 8,
    marginVertical: 3,
  },
  row: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  note: { fontSize: 11, color: "#795D3B", marginTop: 12, lineHeight: 17 },
});
