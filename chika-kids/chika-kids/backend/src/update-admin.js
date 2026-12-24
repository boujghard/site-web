
require("dotenv").config();

const bcrypt = require("bcryptjs");
const pool = require("./config/db");

async function updateAdmin() {
  try {
    const newUsername = "hassan";
    const newPassword = "NewPassword123";

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const result = await pool.query(
      `UPDATE admins
       SET username = $1, password_hash = $2
       WHERE id = 1
       RETURNING id, username`,
      [newUsername, hashedPassword]
    );

    console.log("Admin updated successfully:", result.rows);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await pool.end();
  }
}

updateAdmin();
