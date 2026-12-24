-- Chika Kids / General Store: safe, repeatable migration for dynamic categories.
-- Run this in the Neon SQL Editor before starting the updated backend.
-- Existing categories, products, and site_settings data are retained.

BEGIN;

-- Keep the current relational category design. If the table already exists,
-- only missing columns are added; existing IDs and records are not replaced.
CREATE TABLE IF NOT EXISTS categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL,
    image TEXT,
    button_text TEXT DEFAULT '',
    alt_text TEXT DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE categories ADD COLUMN IF NOT EXISTS name VARCHAR(200);
ALTER TABLE categories ADD COLUMN IF NOT EXISTS slug VARCHAR(220);
ALTER TABLE categories ADD COLUMN IF NOT EXISTS image TEXT;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS button_text TEXT DEFAULT '';
ALTER TABLE categories ADD COLUMN IF NOT EXISTS alt_text TEXT DEFAULT '';
ALTER TABLE categories ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 1;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE categories ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Repair blank legacy values without deleting any category.
UPDATE categories
SET name = 'Category ' || id::text
WHERE name IS NULL OR BTRIM(name) = '';

UPDATE categories
SET slug = 'category-' || id::text
WHERE slug IS NULL OR BTRIM(slug) = '';

UPDATE categories SET button_text = '' WHERE button_text IS NULL;
UPDATE categories SET alt_text = '' WHERE alt_text IS NULL;
UPDATE categories SET sort_order = 1 WHERE sort_order IS NULL OR sort_order < 1;
UPDATE categories SET is_active = TRUE WHERE is_active IS NULL;
UPDATE categories SET created_at = NOW() WHERE created_at IS NULL;
UPDATE categories SET updated_at = NOW() WHERE updated_at IS NULL;

-- The current product model uses category_id and is_featured.
ALTER TABLE products ADD COLUMN IF NOT EXISTS category_id INTEGER;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
CREATE INDEX IF NOT EXISTS products_category_id_idx ON products(category_id);

-- The existing admin model uses username + password_hash.
CREATE TABLE IF NOT EXISTS admins (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(120) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS categories_active_sort_idx ON categories(is_active, sort_order, id);

-- Import old homepage categories only if the relational table is empty.
-- Existing relational categories always take priority.
DO $$
BEGIN
    IF to_regclass('public.site_settings') IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM categories)
    THEN
        INSERT INTO categories
            (name, slug, image, button_text, alt_text, sort_order, is_active)
        SELECT
            COALESCE(NULLIF(item->>'name', ''), NULLIF(item->>'title', ''), 'تصنيف'),
            COALESCE(NULLIF(item->>'slug', ''), NULLIF(item->>'id', ''), 'category-' || item_order::text),
            NULLIF(item->>'image', ''),
            COALESCE(NULLIF(item->>'description', ''), ''),
            COALESCE(NULLIF(item->>'alt', ''), NULLIF(item->>'title', ''), ''),
            CASE
                WHEN COALESCE(item->>'order', '') ~ '^\d+$'
                    THEN GREATEST((item->>'order')::INTEGER, 1)
                ELSE item_order::INTEGER
            END,
            CASE
                WHEN LOWER(COALESCE(item->>'visible', 'true')) IN ('false', '0', 'off') THEN FALSE
                ELSE TRUE
            END
        FROM site_settings s
        CROSS JOIN LATERAL jsonb_array_elements(
            CASE
                WHEN jsonb_typeof(s.settings->'categories') = 'array'
                    THEN s.settings->'categories'
                ELSE '[]'::jsonb
            END
        ) WITH ORDINALITY AS legacy(item, item_order)
        WHERE s.id = 1;
    END IF;
END $$;

-- Preserve legacy product category text by creating missing categories from it.
-- This covers older products that stored their category name/slug in products.category.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'products'
          AND column_name = 'category'
    ) THEN
        INSERT INTO categories
            (name, slug, button_text, alt_text, sort_order, is_active)
        SELECT
            legacy.category_name,
            COALESCE(
                NULLIF(regexp_replace(lower(legacy.category_name), '[^a-z0-9]+', '-', 'g'), ''),
                'legacy-' || substr(md5(lower(legacy.category_name)), 1, 12)
            ),
            '', legacy.category_name, 1, TRUE
        FROM (
            SELECT DISTINCT BTRIM(category::text) AS category_name
            FROM products
            WHERE category IS NOT NULL AND BTRIM(category::text) <> ''
        ) AS legacy
        WHERE NOT EXISTS (
            SELECT 1 FROM categories c
            WHERE LOWER(BTRIM(c.name)) = LOWER(legacy.category_name)
               OR LOWER(BTRIM(c.slug)) = LOWER(legacy.category_name)
        );

        UPDATE products p
        SET category_id = c.id
        FROM categories c
        WHERE p.category_id IS NULL
          AND p.category IS NOT NULL
          AND (LOWER(BTRIM(p.category::text)) = LOWER(BTRIM(c.slug))
               OR LOWER(BTRIM(p.category::text)) = LOWER(BTRIM(c.name)));
    END IF;
END $$;

-- Ensure unique case-insensitive slugs after importing legacy data.
WITH duplicates AS (
    SELECT id, slug,
           ROW_NUMBER() OVER (PARTITION BY LOWER(slug) ORDER BY id) AS row_num
    FROM categories
)
UPDATE categories c
SET slug = c.slug || '-' || c.id::text
FROM duplicates d
WHERE c.id = d.id AND d.row_num > 1;

CREATE UNIQUE INDEX IF NOT EXISTS categories_slug_unique_idx
    ON categories (LOWER(slug));

COMMIT;
