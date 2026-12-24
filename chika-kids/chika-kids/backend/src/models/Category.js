const pool = require("../config/db");

const CATEGORY_COLUMNS = `
    id, name, slug, image, button_text, alt_text,
    sort_order, is_active, created_at, updated_at
`;

const Category = {
    async getAll() {
        const result = await pool.query(`
            SELECT ${CATEGORY_COLUMNS}
            FROM categories
            ORDER BY sort_order ASC, id ASC
        `);
        return result.rows;
    },

    async getActive() {
        const result = await pool.query(`
            SELECT ${CATEGORY_COLUMNS}
            FROM categories
            WHERE is_active = TRUE
            ORDER BY sort_order ASC, id ASC
        `);
        return result.rows;
    },

    async getById(id) {
        const result = await pool.query(
            `SELECT ${CATEGORY_COLUMNS} FROM categories WHERE id = $1 LIMIT 1`,
            [id]
        );
        return result.rows[0] || null;
    },

    // activeOnly=false is used for uniqueness checks in the admin API.
    async getBySlug(slug, activeOnly = true) {
        const result = await pool.query(`
            SELECT ${CATEGORY_COLUMNS}
            FROM categories
            WHERE LOWER(slug) = LOWER($1)
              AND ($2::boolean = FALSE OR is_active = TRUE)
            LIMIT 1
        `, [slug, activeOnly]);
        return result.rows[0] || null;
    },

    async create(data) {
        const result = await pool.query(`
            INSERT INTO categories
                (name, slug, image, button_text, alt_text, sort_order, is_active, created_at, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
            RETURNING ${CATEGORY_COLUMNS}
        `, [
            data.name,
            data.slug,
            data.image || null,
            data.button_text || "",
            data.alt_text || "",
            data.sort_order ?? 1,
            data.is_active !== false
        ]);
        return result.rows[0];
    },

    async update(id, data) {
        const result = await pool.query(`
            UPDATE categories
            SET name = $1,
                slug = $2,
                button_text = $3,
                alt_text = $4,
                sort_order = $5,
                is_active = $6,
                image = COALESCE($7, image),
                updated_at = NOW()
            WHERE id = $8
            RETURNING ${CATEGORY_COLUMNS}
        `, [
            data.name,
            data.slug,
            data.button_text || "",
            data.alt_text || "",
            data.sort_order ?? 1,
            data.is_active !== false,
            data.image || null,
            id
        ]);
        return result.rows[0] || null;
    },

    // A category cannot be deleted while products still use it.
    async delete(id) {
        const result = await pool.query(`
            DELETE FROM categories c
            WHERE c.id = $1
              AND NOT EXISTS (
                  SELECT 1 FROM products p WHERE p.category_id = c.id
              )
            RETURNING c.id, c.name, c.slug
        `, [id]);
        return result.rows[0] || null;
    },

    async hasProducts(id) {
        const result = await pool.query(
            "SELECT EXISTS (SELECT 1 FROM products WHERE category_id = $1) AS used",
            [id]
        );
        return result.rows[0].used;
    }
};

module.exports = Category;
