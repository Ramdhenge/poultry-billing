import React, { useEffect, useState } from "react";
import {
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COMPANY } from "./src/constants/company";
import { COLORS } from "./src/constants/theme";
import { EntryScreen } from "./src/screens/EntryScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { ReportsScreen } from "./src/screens/ReportsScreen";
import { StockScreen } from "./src/screens/StockScreen";
import { getEntries, getProducts, initDatabase } from "./src/storage/database";
import { EntryRow, ProductRow, TabName } from "./src/types/billing";

const TABS: TabName[] = ["Home", "Sales", "Purchase", "Stock", "Reports"];

export default function App() {
  const [tab, setTab] = useState<TabName>("Home");
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [entries, setEntries] = useState<EntryRow[]>([]);

  const refresh = () => {
    setProducts(getProducts());
    setEntries(getEntries());
  };

  useEffect(() => {
    initDatabase();
    refresh();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Image
          source={require("./assets/company-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.headerInfo}>
          <Text style={styles.brand}>Poultry Billing</Text>
          <Text style={styles.subtitle}>{COMPANY.name}</Text>
        </View>
      </View>

      <View style={styles.nav}>
        {TABS.map((item) => {
          const active = tab === item;
          return (
            <TouchableOpacity
              key={item}
              onPress={() => setTab(item)}
              style={[styles.navItem, active && styles.navItemActive]}
            >
              <Text style={[styles.navText, active && styles.navTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {tab === "Home" && <HomeScreen products={products} entries={entries} />}
        {tab === "Sales" && (
          <EntryScreen kind="SALE" products={products} onSaved={refresh} />
        )}
        {tab === "Purchase" && (
          <EntryScreen kind="PURCHASE" products={products} onSaved={refresh} />
        )}
        {tab === "Stock" && (
          <StockScreen products={products} onChanged={refresh} />
        )}
        {tab === "Reports" && <ReportsScreen entries={entries} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 0,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logo: {
    width: 124,
    height: 50,
    backgroundColor: COLORS.surface,
    borderRadius: 7,
    paddingHorizontal: 4,
  },
  headerInfo: { flex: 1 },
  brand: { color: COLORS.surface, fontSize: 20, fontWeight: "800" },
  subtitle: { color: COLORS.surface, fontSize: 12 },
  nav: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: COLORS.surface,
  },
  navItem: { padding: 10 },
  navItemActive: { borderBottomWidth: 3, borderColor: COLORS.primary },
  navText: { color: COLORS.text, fontWeight: "400" },
  navTextActive: { fontWeight: "700" },
  content: { padding: 16 },
});
