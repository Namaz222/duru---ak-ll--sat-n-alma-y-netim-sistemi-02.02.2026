
export type UnitType = 'kg' | 'gr' | 'lt' | 'adet' | 'paket' | 'kutu' | 'koli' | 'çuval' | 'kova' | 'kavanoz';

export type UserRole = 'SATINALMA' | 'MUTFAK';

export interface Product {
  id: string;
  name: string;
  unit: UnitType;
  created_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  contact_person: string;
  email: string;
  address: string;
  service_areas: string[]; // Stored as JSON/Text array
  other_description?: string;
  created_at: string;
}

export type RequestStatus = 'Beklemede' | 'Sipariş Verildi' | 'Teslim Alındı';

export interface PurchaseRequest {
  id: string;
  product_id: string;
  quantity: number;
  brand?: string;
  feature?: string;
  note?: string;
  status: RequestStatus;
  created_at: string;
  product?: Product;
}

export interface Order {
  id: string;
  request_id?: string;
  product_id: string;
  supplier_id: string;
  unit_price: number;
  vat_rate: number;
  total_price: number;
  received_at: string;
  product?: Product;
  supplier?: Supplier;
}

export interface PriceOffer {
  id: string;
  product_id: string;
  supplier_name: string;
  price: number;
  brand?: string;
  feature?: string;
  note?: string;
  created_at: string;
  product?: Product;
}

export interface MonthlyBestPrice {
  product_id: string;
  product_name: string;
  unit: string;
  best_price: number;
  supplier_name: string;
  supplier_contact: string;
  supplier_email: string;
  source_type: 'INTERNAL' | 'EXTERNAL';
  price_date: string;
}
