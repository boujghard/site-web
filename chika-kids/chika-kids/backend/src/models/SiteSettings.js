// models/SiteSettings.js

const pool = require("../config/db");

const SiteSettings = {

    // =========================
    // GET SETTINGS
    // =========================
    async get() {

        const result = await pool.query(`
            SELECT
                id,
                settings,
                updated_at
            FROM site_settings
            WHERE id = 1
            LIMIT 1
        `);

        if (result.rows.length === 0) {
            return null;
        }

        return result.rows[0];
    },

    // =========================
    // SAVE SETTINGS
    // =========================
    async save(settings) {

        const result = await pool.query(
            `
            INSERT INTO site_settings
                (id, settings, updated_at)
            VALUES
                (1, $1::jsonb, NOW())

            ON CONFLICT (id)
            DO UPDATE SET
                settings = EXCLUDED.settings,
                updated_at = NOW()

            RETURNING
                id,
                settings,
                updated_at
            `,
            [JSON.stringify(settings)]
        );

        return result.rows[0];
    },

    // =========================
    // CREATE TABLE
    // =========================
    async createTable() {

        await pool.query(`
            CREATE TABLE IF NOT EXISTS site_settings (

                id INTEGER PRIMARY KEY,

                settings JSONB NOT NULL DEFAULT '{}'::jsonb,

                updated_at TIMESTAMPTZ
                    NOT NULL DEFAULT NOW()

            )
        `);

        return true;
    }
};

module.exports = SiteSettings;