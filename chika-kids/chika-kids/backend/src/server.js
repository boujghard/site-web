
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const pool = require("./config/db");
const SiteSettings = require("./models/SiteSettings");

const adminRoutes = require("./routes/adminRoutes");
const productRoutes = require("./routes/productRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const app = express();


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());

app.use(
    express.json({
        limit: "2mb"
    })
);


// =====================================================
// ADMIN ROUTES
// =====================================================

app.use(
    "/api/admin",
    adminRoutes
);


// =====================================================
// PRODUCT ROUTES
// =====================================================

app.use(
    "/api/products",
    productRoutes
);


// =====================================================
// CATEGORY ROUTES
// نظام إدارة الفئات الديناميكي CRUD
// GET / POST / PUT / DELETE
// =====================================================

app.use(
    "/api/categories",
    categoryRoutes
);


// =====================================================
// SETTINGS ROUTES
// =====================================================

app.use(
    "/api/settings",
    settingsRoutes
);


// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: " Backend is working!"
    });
});


// =====================================================
// TEST DATABASE
// =====================================================

app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        res.json({
            success: true,
            message: "Database connected successfully",
            time: result.rows[0].current_time
        });

    } catch (error) {
        console.error(
            "Database connection error:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: error.message
        });
    }
});


// =====================================================
// DEBUG PRODUCTS
// =====================================================

app.get("/api/debug-products", async (req, res) => {
    try {
        const dbInfo = await pool.query(`
            SELECT
                current_database() AS database_name,
                current_schema() AS schema_name,
                current_user AS database_user
        `);

        const products = await pool.query(`
            SELECT
                p.id,
                p.name,
                p.price,
                p.description,
                p.image,
                p.category,
                p.category_id,
                p.is_featured,
                c.name AS category_name,
                c.slug AS category_slug
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.id
            ORDER BY p.id DESC
        `);

        res.json({
            success: true,
            database: dbInfo.rows[0],
            count: products.rows.length,
            products: products.rows
        });

    } catch (error) {
        console.error(
            "Debug products error:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


const orderRoutes = require("./routes/orderRoutes");

app.use("/api/orders", orderRoutes);


// =====================================================
// 404 - ROUTE NOT FOUND
// =====================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});


// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================

app.use((err, req, res, next) => {
    console.error("Server error:", err);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error"
    });
});


// =====================================================
// PORT
// =====================================================

const PORT = process.env.PORT || 5000;


// =====================================================
// INITIALIZE DATABASE
// =====================================================

async function ensureAdminsTable() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS admins (
            id                SERIAL PRIMARY KEY,
            username          VARCHAR(60) NOT NULL UNIQUE,
            password_hash     TEXT NOT NULL,
            email             VARCHAR(160) UNIQUE,
            role              VARCHAR(20) NOT NULL DEFAULT 'admin',
            is_active         BOOLEAN NOT NULL DEFAULT TRUE,
            token_version     INTEGER NOT NULL DEFAULT 1,
            last_login_at     TIMESTAMPTZ,
            password_changed_at TIMESTAMPTZ,
            created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `);

    await pool.query(`
        ALTER TABLE admins
            ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1,
            ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ;
    `);

    const existing = await pool.query(
        "SELECT id FROM admins LIMIT 1"
    );

    if (!existing.rows.length && process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) {
        const hash = await bcrypt.hash(String(process.env.ADMIN_PASSWORD), 12);
        await pool.query(
            `INSERT INTO admins (username, password_hash, role)
             VALUES ($1, $2, 'admin')
             ON CONFLICT (username) DO NOTHING`,
            [String(process.env.ADMIN_USERNAME).trim(), hash]
        );
        console.log("Seeded initial admin account from environment variables.");
    }
}

async function initializeDatabase() {
    try {
        console.log("Initializing database...");

        await SiteSettings.createTable();
        console.log("site_settings table is ready");

        await ensureAdminsTable();
        console.log("admins table is ready");

        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        console.log("PostgreSQL connected successfully");
        console.log("Database time:", result.rows[0].current_time);

    } catch (error) {
        console.error("Database initialization failed:");
        console.error(error.message);
        console.error(error.stack);
    }
}


// =====================================================
// START SERVER
// =====================================================

async function startServer() {
    await initializeDatabase();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`http://localhost:${PORT}`);
        console.log(`Categories API: http://localhost:${PORT}/api/categories`);
    });
}

startServer();


// =====================================================
// EXPORT FOR VERCEL
// =====================================================

module.exports = app;