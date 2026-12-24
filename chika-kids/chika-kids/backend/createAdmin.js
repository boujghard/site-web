require("dotenv").config();

const bcrypt = require("bcryptjs");
const pool = require("./src/config/db");

async function createAdmin() {
    const [username, password] = process.argv.slice(2);

    if (!username || !password) {
        console.error("Usage: node createAdmin.js <username> <strong-password>");
        process.exitCode = 1;
        await pool.end();
        return;
    }

    if (password.length < 12) {
        console.error("Password must contain at least 12 characters.");
        process.exitCode = 1;
        await pool.end();
        return;
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const existing = await pool.query(
            "SELECT id FROM admins WHERE username = $1 LIMIT 1",
            [username.trim()]
        );
        if (existing.rows[0]) {
            await pool.query(
                "UPDATE admins SET password_hash = $1 WHERE id = $2",
                [passwordHash, existing.rows[0].id]
            );
            console.log(`Password updated for admin '${username.trim()}'.`);
        } else {
            await pool.query(
                "INSERT INTO admins (username, password_hash) VALUES ($1, $2)",
                [username.trim(), passwordHash]
            );
            console.log(`Admin account '${username.trim()}' created successfully.`);
        }
    } catch (error) {
        console.error("Could not save admin account:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

createAdmin();
