
-- DURU: Akıllı Satın Alma Yönetim Sistemi SQL Şeması

-- 1. Products Tablosu
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  unit TEXT NOT NULL CHECK (unit IN ('kg','gr','lt','adet','paket','kutu','koli','çuval','kova','kavanoz')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Suppliers Tablosu
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  contact_person TEXT,
  email TEXT,
  address TEXT,
  service_areas JSONB DEFAULT '[]'::jsonb,
  other_description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Purchase Requests Tablosu
CREATE TABLE purchase_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id),
  quantity NUMERIC NOT NULL DEFAULT 1,
  brand TEXT,
  feature TEXT,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'Beklemede' CHECK (status IN ('Beklemede', 'Sipariş Verildi', 'Teslim Alındı')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Orders (Kesinleşmiş Alımlar - İÇ KAYNAK)
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID REFERENCES purchase_requests(id) ON DELETE SET NULL,
  product_id UUID REFERENCES products(id),
  supplier_id UUID REFERENCES suppliers(id),
  unit_price NUMERIC NOT NULL,
  vat_rate NUMERIC DEFAULT 1,
  total_price NUMERIC NOT NULL,
  received_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Price Offers (Dış Kaynak Teklifleri)
CREATE TABLE price_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id),
  supplier_name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Uygulama Ayarları (Şifreler)
CREATE TABLE app_settings (
  role TEXT PRIMARY KEY,
  pin TEXT NOT NULL
);

-- Başlangıç Şifreleri (Kullanıcı bunları daha sonra değiştirebilir)
INSERT INTO app_settings (role, pin) VALUES ('SATINALMA', '123456'), ('MUTFAK', '111111');

-- 7. Zeka Paneli İçin SQL View (Son 1 Ay En İyi Fiyatlar)
CREATE OR REPLACE VIEW monthly_best_prices AS
WITH all_prices AS (
  -- İç Kaynak: Daha önce satın alınanlar
  SELECT 
    o.product_id,
    o.unit_price as price,
    s.name as supplier_name,
    s.phone as supplier_contact,
    s.email as supplier_email,
    'INTERNAL' as source_type,
    o.received_at as price_date
  FROM orders o
  JOIN suppliers s ON o.supplier_id = s.id
  WHERE o.received_at >= (now() - interval '30 days')
  
  UNION ALL
  
  -- Dış Kaynak: Alınan fiyat teklifleri
  SELECT 
    p.product_id,
    p.price,
    p.supplier_name,
    'Bilinmiyor' as supplier_contact,
    'Bilinmiyor' as supplier_email,
    'EXTERNAL' as source_type,
    p.created_at as price_date
  FROM price_offers p
  WHERE p.created_at >= (now() - interval '30 days')
),
ranked_prices AS (
  SELECT 
    ap.*,
    ROW_NUMBER() OVER (PARTITION BY ap.product_id ORDER BY ap.price ASC) as price_rank
  FROM all_prices ap
)
SELECT 
  rp.product_id,
  pr.name as product_name,
  pr.unit,
  rp.price as best_price,
  rp.supplier_name,
  rp.supplier_contact,
  rp.supplier_email,
  rp.source_type,
  rp.price_date
FROM ranked_prices rp
JOIN products pr ON rp.product_id = pr.id
WHERE rp.price_rank = 1;

-- Row Level Security (Basitlik için anonim erişime izin verilmiştir, gerçek prodüksiyonda kısıtlanmalıdır)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON products FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON suppliers FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE purchase_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON purchase_requests FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON orders FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE price_offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON price_offers FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON app_settings FOR ALL USING (true) WITH CHECK (true);
