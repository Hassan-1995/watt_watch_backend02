const pool = require("../config/db");

const getCurrentMonth = async (req, res) => {
  const { user_id, device_id } = req.params;
  try {
    const [rows] = await pool.query(
      `
        SELECT * 
        FROM energy_log_daily
        WHERE user_id = ?
          AND device_id = ?
          AND MONTH(end_time) = MONTH(CURDATE())
          AND YEAR(end_time) = YEAR(CURDATE())
        ORDER BY end_time ASC
      `,
      [user_id, device_id]
    );
    res.json(rows);
  } catch (error) {
    console.error("energy_log_daily Query error:", error);
    res.status(500).json({ error: "Database error" });
  }
};

module.exports = { getCurrentMonth };
