import * as SQLite from 'expo-sqlite';
import { DEFAULT_PRODUCTS } from '../constants/products';
import { EntryInput, EntryRow, ProductInput, ProductRow } from '../types/billing';

const db = SQLite.openDatabaseSync('poultry-billing.db');

function ensureColumn(table: string, column: string, definition: string): void {
  const cols = db.getAllSync<{ name: string }>(`PRAGMA table_info(${table})`).map((c) => c.name);
  if (!cols.includes(column)) {
    db.execSync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export function initDatabase(): void {
  db.execSync(
    'CREATE TABLE IF NOT EXISTS products(' +
      'id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      'name TEXT,' +
      'unit TEXT,' +
      'stock REAL,' +
      'rate REAL,' +
      'gst REAL,' +
      'mrp REAL,' +
      'distributor_rate REAL,' +
      'farmer_rate REAL' +
      '); ' +
      'CREATE TABLE IF NOT EXISTS entries(' +
      'id INTEGER PRIMARY KEY AUTOINCREMENT,' +
      'kind TEXT,' +
      'party TEXT,' +
      'product TEXT,' +
      'qty REAL,' +
      'rate REAL,' +
      'gst REAL,' +
      'total REAL,' +
      'date TEXT,' +
      'invoice_no TEXT,' +
      'invoice_date TEXT,' +
      'po_no TEXT,' +
      'po_date TEXT' +
      ');'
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
          [item.unit, item.farmerRate, item.mrp, item.distributorRate, item.farmerRate, match.id]
        );
      }
    }
  });
}

export function getProducts(): ProductRow[] {
  return db.getAllSync<ProductRow>('SELECT * FROM products ORDER BY id');
}

export function getEntries(): EntryRow[] {
  return db.getAllSync<EntryRow>('SELECT * FROM entries ORDER BY id DESC');
}

export function insertProduct(input: ProductInput): void {
  db.runSync(
    'INSERT INTO products(name,unit,stock,rate,gst,mrp,distributor_rate,farmer_rate) VALUES(?,?,?,?,?,?,?,?)',
    [
      input.name,
      input.unit,
      input.stock,
      input.farmerRate,
      input.gst,
      input.mrp,
      input.distributorRate,
      input.farmerRate,
    ]
  );
}

export function updateProduct(id: number, input: ProductInput): void {
  db.runSync(
    'UPDATE products SET name=?, unit=?, stock=?, rate=?, gst=?, mrp=?, distributor_rate=?, farmer_rate=? WHERE id=?',
    [
      input.name,
      input.unit,
      input.stock,
      input.farmerRate,
      input.gst,
      input.mrp,
      input.distributorRate,
      input.farmerRate,
      id,
    ]
  );
}

export function removeProduct(id: number): void {
  db.runSync('DELETE FROM products WHERE id=?', [id]);
}

export function recordEntry(input: EntryInput): void {
  db.withTransactionSync(() => {
    db.runSync(
      'INSERT INTO entries(kind,party,product,qty,rate,gst,total,date,invoice_no,invoice_date,po_no,po_date) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
      [
        input.kind,
        input.party,
        input.productName,
        input.qty,
        input.rate,
        input.gst,
        input.total,
        new Date().toISOString(),
        input.invoiceNo,
        input.invoiceDate,
        input.poNo,
        input.poDate,
      ]
    );
    db.runSync('UPDATE products SET stock=stock+? WHERE id=?', [
      input.kind === 'PURCHASE' ? input.qty : -input.qty,
      input.productId,
    ]);
  });
}
