ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS referenced_product_id INTEGER REFERENCES market_products (id) ON DELETE SET NULL;
