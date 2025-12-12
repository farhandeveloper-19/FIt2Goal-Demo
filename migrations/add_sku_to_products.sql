-- Add SKU column to products table
alter table public.products add column sku text;

-- Add unique constraint to SKU (optional but recommended, scoped to outlet?)
-- For now, let's just add the column. Uniqueness might be tricky if multiple outlets use same SKU or if user wants duplicates.
-- Let's keep it simple.

-- Create index for faster lookup
create index idx_products_sku on public.products(sku);
