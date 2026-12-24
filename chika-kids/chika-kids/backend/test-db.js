require("dotenv").config();

const { Pool } = require("pg");

console.log("DATABASE_URL exists:", !!process.env.DATABASE_URL);

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    },
    max: 1,
    connectionTimeoutMillis: 20000,
    idleTimeoutMillis: 5000
});

async function testDatabase() {
    try {
        console.log("Connecting to PostgreSQL...");

        const result = await pool.query(`
            SELECT
                NOW() AS current_time,
                version() AS postgres_version
        `);

        console.log("DATABASE TEST SUCCESS");
        console.log(result.rows[0]);

    } catch (error) {
        console.error("DATABASE TEST FAILED");
        console.error("Message:", error.message);
        console.error("Code:", error.code);
        console.error("Cause:", error.cause);
    } finally {
        await pool.end();
        console.log("Pool closed");
    }
}

testDatabase();