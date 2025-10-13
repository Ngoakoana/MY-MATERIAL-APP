/*
  # Material Management System Schema

  1. New Tables
    - `materials`
      - `id` (uuid, primary key)
      - `name` (text) - Material name
      - `description` (text) - Material description
      - `sku` (text, unique) - Stock keeping unit
      - `unit` (text) - Unit of measurement (kg, pcs, liters, etc.)
      - `quantity` (numeric) - Current stock quantity
      - `min_quantity` (numeric) - Minimum stock level for alerts
      - `unit_price` (numeric) - Price per unit
      - `category` (text) - Material category
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `customers`
      - `id` (uuid, primary key)
      - `name` (text) - Customer name
      - `email` (text) - Customer email
      - `phone` (text) - Customer phone
      - `address` (text) - Customer address
      - `created_at` (timestamptz)
    
    - `suppliers`
      - `id` (uuid, primary key)
      - `name` (text) - Supplier name
      - `email` (text) - Supplier email
      - `phone` (text) - Supplier phone
      - `address` (text) - Supplier address
      - `created_at` (timestamptz)
    
    - `quotations`
      - `id` (uuid, primary key)
      - `quote_number` (text, unique) - Auto-generated quote number
      - `customer_id` (uuid) - Reference to customers
      - `status` (text) - pending, approved, rejected, expired
      - `valid_until` (date) - Quotation validity date
      - `subtotal` (numeric) - Subtotal amount
      - `tax` (numeric) - Tax amount
      - `total` (numeric) - Total amount
      - `notes` (text) - Additional notes
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `quotation_items`
      - `id` (uuid, primary key)
      - `quotation_id` (uuid) - Reference to quotations
      - `material_id` (uuid) - Reference to materials
      - `quantity` (numeric) - Quoted quantity
      - `unit_price` (numeric) - Price per unit at quote time
      - `total` (numeric) - Line total
    
    - `orders`
      - `id` (uuid, primary key)
      - `order_number` (text, unique) - Auto-generated order number
      - `customer_id` (uuid) - Reference to customers
      - `quotation_id` (uuid, nullable) - Reference to quotations if converted
      - `status` (text) - pending, confirmed, processing, completed, cancelled
      - `order_date` (date) - Order date
      - `delivery_date` (date, nullable) - Expected/actual delivery date
      - `subtotal` (numeric) - Subtotal amount
      - `tax` (numeric) - Tax amount
      - `total` (numeric) - Total amount
      - `notes` (text) - Additional notes
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `order_items`
      - `id` (uuid, primary key)
      - `order_id` (uuid) - Reference to orders
      - `material_id` (uuid) - Reference to materials
      - `quantity` (numeric) - Ordered quantity
      - `unit_price` (numeric) - Price per unit at order time
      - `total` (numeric) - Line total
    
    - `delivery_notes`
      - `id` (uuid, primary key)
      - `delivery_number` (text, unique) - Auto-generated delivery note number
      - `order_id` (uuid) - Reference to orders
      - `delivery_date` (date) - Actual delivery date
      - `recipient_name` (text) - Name of person receiving
      - `recipient_signature` (text, nullable) - Signature or confirmation
      - `notes` (text) - Delivery notes
      - `status` (text) - pending, delivered, returned
      - `created_at` (timestamptz)
    
    - `delivery_note_items`
      - `id` (uuid, primary key)
      - `delivery_note_id` (uuid) - Reference to delivery_notes
      - `material_id` (uuid) - Reference to materials
      - `quantity` (numeric) - Delivered quantity
    
    - `receipts`
      - `id` (uuid, primary key)
      - `receipt_number` (text, unique) - Auto-generated receipt number
      - `order_id` (uuid) - Reference to orders
      - `payment_date` (date) - Payment date
      - `amount` (numeric) - Payment amount
      - `payment_method` (text) - cash, bank_transfer, cheque, card
      - `reference_number` (text, nullable) - Transaction/cheque reference
      - `notes` (text) - Payment notes
      - `created_at` (timestamptz)
    
    - `material_transactions`
      - `id` (uuid, primary key)
      - `material_id` (uuid) - Reference to materials
      - `transaction_type` (text) - purchase, sale, adjustment, return
      - `quantity` (numeric) - Transaction quantity (positive or negative)
      - `reference_type` (text) - order, delivery_note, adjustment
      - `reference_id` (uuid, nullable) - Reference to related record
      - `notes` (text) - Transaction notes
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for public access (no auth implemented yet)
    
  3. Important Notes
    - All monetary values use numeric type for precision
    - Status fields use text for flexibility
    - Automatic timestamps for audit trail
    - Transaction log for material movements
    - Sequential numbering for documents (quotes, orders, etc.)
*/

-- Create materials table
CREATE TABLE IF NOT EXISTS materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  sku text UNIQUE NOT NULL,
  unit text NOT NULL DEFAULT 'pcs',
  quantity numeric NOT NULL DEFAULT 0,
  min_quantity numeric NOT NULL DEFAULT 0,
  unit_price numeric NOT NULL DEFAULT 0,
  category text DEFAULT 'General',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create quotations table
CREATE TABLE IF NOT EXISTS quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_number text UNIQUE NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'pending',
  valid_until date NOT NULL,
  subtotal numeric NOT NULL DEFAULT 0,
  tax numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create quotation_items table
CREATE TABLE IF NOT EXISTS quotation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id uuid REFERENCES quotations(id) ON DELETE CASCADE,
  material_id uuid REFERENCES materials(id) ON DELETE RESTRICT,
  quantity numeric NOT NULL,
  unit_price numeric NOT NULL,
  total numeric NOT NULL
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE RESTRICT,
  quotation_id uuid REFERENCES quotations(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending',
  order_date date NOT NULL DEFAULT CURRENT_DATE,
  delivery_date date,
  subtotal numeric NOT NULL DEFAULT 0,
  tax numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  material_id uuid REFERENCES materials(id) ON DELETE RESTRICT,
  quantity numeric NOT NULL,
  unit_price numeric NOT NULL,
  total numeric NOT NULL
);

-- Create delivery_notes table
CREATE TABLE IF NOT EXISTS delivery_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_number text UNIQUE NOT NULL,
  order_id uuid REFERENCES orders(id) ON DELETE RESTRICT,
  delivery_date date NOT NULL DEFAULT CURRENT_DATE,
  recipient_name text NOT NULL,
  recipient_signature text,
  notes text DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create delivery_note_items table
CREATE TABLE IF NOT EXISTS delivery_note_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_note_id uuid REFERENCES delivery_notes(id) ON DELETE CASCADE,
  material_id uuid REFERENCES materials(id) ON DELETE RESTRICT,
  quantity numeric NOT NULL
);

-- Create receipts table
CREATE TABLE IF NOT EXISTS receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number text UNIQUE NOT NULL,
  order_id uuid REFERENCES orders(id) ON DELETE RESTRICT,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  amount numeric NOT NULL,
  payment_method text NOT NULL DEFAULT 'cash',
  reference_number text,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create material_transactions table
CREATE TABLE IF NOT EXISTS material_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid REFERENCES materials(id) ON DELETE RESTRICT,
  transaction_type text NOT NULL,
  quantity numeric NOT NULL,
  reference_type text,
  reference_id uuid,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_note_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_transactions ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust based on auth requirements)
CREATE POLICY "Allow public read access to materials"
  ON materials FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to materials"
  ON materials FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to customers"
  ON customers FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to customers"
  ON customers FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to suppliers"
  ON suppliers FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to suppliers"
  ON suppliers FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to quotations"
  ON quotations FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to quotations"
  ON quotations FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to quotation_items"
  ON quotation_items FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to quotation_items"
  ON quotation_items FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to orders"
  ON orders FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to orders"
  ON orders FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to order_items"
  ON order_items FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to order_items"
  ON order_items FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to delivery_notes"
  ON delivery_notes FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to delivery_notes"
  ON delivery_notes FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to delivery_note_items"
  ON delivery_note_items FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to delivery_note_items"
  ON delivery_note_items FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to receipts"
  ON receipts FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to receipts"
  ON receipts FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to material_transactions"
  ON material_transactions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public write access to material_transactions"
  ON material_transactions FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_materials_sku ON materials(sku);
CREATE INDEX IF NOT EXISTS idx_materials_category ON materials(category);
CREATE INDEX IF NOT EXISTS idx_quotations_customer ON quotations(customer_id);
CREATE INDEX IF NOT EXISTS idx_quotations_status ON quotations(status);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_delivery_notes_order ON delivery_notes(order_id);
CREATE INDEX IF NOT EXISTS idx_receipts_order ON receipts(order_id);
CREATE INDEX IF NOT EXISTS idx_material_transactions_material ON material_transactions(material_id);
