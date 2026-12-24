const pool = require("../config/db");

const Product = {

    // =====================================================
    // جلب جميع المنتجات
    // =====================================================
    async getAll() {

        const result = await pool.query(`
            SELECT
                p.*,

                c.name AS category_name,
                c.slug AS category_slug,
                c.image AS category_image

            FROM products p

            LEFT JOIN categories c
                ON p.category_id = c.id

            ORDER BY p.id DESC
        `);

        return result.rows;
    },


    // =====================================================
    // جلب منتج واحد
    // =====================================================
    async getById(id) {

        const result = await pool.query(`
            SELECT
                p.*,

                c.name AS category_name,
                c.slug AS category_slug,
                c.image AS category_image

            FROM products p

            LEFT JOIN categories c
                ON p.category_id = c.id

            WHERE p.id = $1

            LIMIT 1
        `, [id]);

        return result.rows[0];
    },


    // =====================================================
    // جلب المنتجات حسب الفئة
    // =====================================================
    async getByCategory(categoryId) {

        const result = await pool.query(`
            SELECT
                p.*,

                c.name AS category_name,
                c.slug AS category_slug,
                c.image AS category_image

            FROM products p

            INNER JOIN categories c
                ON p.category_id = c.id

            WHERE p.category_id = $1
              AND c.is_active = TRUE

            ORDER BY p.id DESC
        `, [categoryId]);

        return result.rows;
    },


    // =====================================================
    // جلب المنتجات المقترحة فقط
    // =====================================================
    async getFeatured() {

        const result = await pool.query(`
            SELECT
                p.*,

                c.name AS category_name,
                c.slug AS category_slug,
                c.image AS category_image

            FROM products p

            LEFT JOIN categories c
                ON p.category_id = c.id

            WHERE p.is_featured = TRUE

            ORDER BY p.id DESC
        `);

        return result.rows;
    },


    // =====================================================
    // إنشاء منتج
    // =====================================================
    async create(data) {

        const {
            name,
            price,
            description,
            image,
            category_id,
            is_featured
        } = data;

        const result = await pool.query(`
            INSERT INTO products
            (
                name,
                price,
                description,
                image,
                category_id,
                is_featured,
                created_at
            )

            VALUES
            (
                $1,
                $2,
                $3,
                $4,
                $5,
                $6,
                NOW()
            )

            RETURNING *
        `, [
            name,
            price,
            description,
            image,
            category_id || null,
            is_featured === true || is_featured === "true"
        ]);

        return result.rows[0];
    },


    // =====================================================
    // تعديل منتج
    // =====================================================
    async update(id, data) {

        const {
            name,
            price,
            description,
            image,
            category_id,
            is_featured
        } = data;

        const result = await pool.query(`
            UPDATE products

            SET
                name = $1,
                price = $2,
                description = $3,

                image = COALESCE($4, image),

                category_id = $5,

                is_featured = $6

            WHERE id = $7

            RETURNING *
        `, [
            name,
            price,
            description,

            image || null,

            category_id || null,

            is_featured === true || is_featured === "true",

            id
        ]);

        return result.rows[0];
    },


    // =====================================================
    // حذف منتج
    // =====================================================
    async delete(id) {

        const result = await pool.query(`
            DELETE FROM products
            WHERE id = $1
            RETURNING *
        `, [id]);

        return result.rows[0];
    }

};

module.exports = Product;