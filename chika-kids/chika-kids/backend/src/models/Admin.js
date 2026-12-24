const pool = require("../config/db");

const Admin = {
  async findByUsername(username) {
    const result = await pool.query(
      "SELECT * FROM admins WHERE username = $1 LIMIT 1",
      [username]
    );

    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT id, username, password_hash, email, role, token_version, updated_at
       FROM admins
       WHERE id = $1
       LIMIT 1`,
      [id]
    );

    return result.rows[0];
  },

  async updateCredentials({ id, username, passwordHash, passwordChanged, tokenVersion }) {
    const result = await pool.query(
      `UPDATE admins
       SET username = $1,
           password_hash = $2,
           token_version = $3,
           password_changed_at = CASE WHEN $4::boolean THEN NOW() ELSE password_changed_at END,
           updated_at = NOW()
       WHERE id = $5
       RETURNING id, username, email, role, token_version, updated_at`,
      [username, passwordHash, tokenVersion, Boolean(passwordChanged), id]
    );

    return result.rows[0];
  }
};

module.exports = Admin;