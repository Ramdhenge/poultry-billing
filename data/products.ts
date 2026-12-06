export interface CatalogProduct {
  name: string;
  unit: string;
  mrp: number;
  distributorRate: number;
  farmerRate: number;
  gst: number;
}

export const DEFAULT_PRODUCTS: CatalogProduct[] = [
  { name: 'Free Tox (5 Ltr)', unit: '5 Ltr', mrp: 2007, distributorRate: 900, farmerRate: 1250, gst: 18 },
  { name: 'Free Tox (1 Ltr)', unit: '1 Ltr', mrp: 540, distributorRate: 195, farmerRate: 270, gst: 18 },
  { name: 'Prime Gut', unit: '1 Kg', mrp: 1600, distributorRate: 750, farmerRate: 1100, gst: 18 },
  { name: 'Ammofree', unit: '500 Gm', mrp: 900, distributorRate: 450, farmerRate: 600, gst: 18 },
  { name: 'Aastugut', unit: '20 Gm', mrp: 207, distributorRate: 111, farmerRate: 141, gst: 18 },
  { name: 'Tumoolphage', unit: '1 Kg', mrp: 3105, distributorRate: 1800, farmerRate: 2500, gst: 18 },
  { name: 'Pesflu', unit: '1 Ltr', mrp: 999, distributorRate: 550, farmerRate: 850, gst: 18 },
  { name: 'Mycosurf', unit: '1 Ltr', mrp: 1800, distributorRate: 950, farmerRate: 1300, gst: 18 },
  { name: 'Cocisure', unit: '1 Ltr', mrp: 1800, distributorRate: 950, farmerRate: 1300, gst: 18 },
  { name: 'VP Novachick', unit: '500 Gm', mrp: 1800, distributorRate: 500, farmerRate: 900, gst: 18 },
  { name: 'BccKll', unit: '20 Kg', mrp: 4800, distributorRate: 2000, farmerRate: 3500, gst: 18 },
];
