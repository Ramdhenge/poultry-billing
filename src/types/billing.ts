export type TabName = 'Home' | 'Sales' | 'Purchase' | 'Stock' | 'Reports';
export type EntryKind = 'SALE' | 'PURCHASE';
export type RateTier = 'farmer' | 'distributor' | 'mrp';

export interface CatalogProduct {
  name: string;
  unit: string;
  mrp: number;
  distributorRate: number;
  farmerRate: number;
  gst: number;
}

export interface ProductRow {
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

export interface EntryRow {
  id: number;
  kind: EntryKind;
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

export interface ProductInput {
  name: string;
  unit: string;
  stock: number;
  mrp: number;
  distributorRate: number;
  farmerRate: number;
  gst: number;
}

export interface EntryInput {
  kind: EntryKind;
  party: string;
  productId: number;
  productName: string;
  qty: number;
  rate: number;
  gst: number;
  total: number;
  invoiceNo: string;
  invoiceDate: string;
  poNo: string;
  poDate: string;
}
