const pool = require("../config/db");

const getLast30Minutes = async (req, res) => {
  const { user_id, device_id } = req.params;
  try {
    const [rows] = await pool.query(
      `
        SELECT * 
        FROM energy_log_five_minutes
        WHERE user_id = ?
          AND device_id = ?
          AND created_at >= NOW() - INTERVAL 30 MINUTE
        ORDER BY created_at ASC
      `,
      [user_id, device_id]
    );
    res.json(rows);
  } catch (error) {
    console.error("energy_log_five_minutes Query error:", error);
    res.status(500).json({ error: "Database error" });
  }
};

module.exports = { getLast30Minutes };
