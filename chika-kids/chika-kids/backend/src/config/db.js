
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    ssl: {
        rejectUnauthorized: false
    },

    // اختبار الاستقرار مع Neon
    max: 1,

    // إغلاق الاتصال الخامل
    idleTimeoutMillis: 5000,

    // وقت انتظار الاتصال
    connectionTimeoutMillis: 20000,

    // إعادة تدوير الاتصال
    maxLifetimeSeconds: 300
});

pool.on("connect", () => {
    console.log("PostgreSQL connected successfully");
});

pool.on("error", (err) => {
    console.error("PostgreSQL pool error:", err.message);
});

module.exports = pool;