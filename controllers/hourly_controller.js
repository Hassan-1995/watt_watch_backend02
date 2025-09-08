const pool = require("../config/db");

const getTodays = async (req, res) => {
  const { user_id, device_id } = req.params;
  try {
    const [rows] = await pool.query(
      `
        SELECT * 
        FROM energy_log_hourly
        WHERE user_id = ?
          AND device_id = ?
          AND DATE(end_time) = CURDATE()
        ORDER BY end_time ASC
      `,
      [user_id, device_id]
    );
    res.json(rows);
  } catch (error) {
    console.error("energy_log_hourly Query error:", error);
    res.status(500).json({ error: "Database error" });
  }
};

module.exports = { getTodays };
