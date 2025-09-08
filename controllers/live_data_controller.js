const pool = require("../config/db");

const upsertEnergyData = async (req, res) => {
  const {
    user_id,
    device_id,
    voltage,
    current,
    power_factor,
    frequency,
    power,
    energy,
  } = req.body;
  try {
    if (!user_id || !device_id) {
      return res.status(400).json({ error: "Missing user_id or device_id" });
    }

    // Query 1: Upsert into live_energy_data
    const liveQuery = `
      INSERT INTO live_energy_data 
        (user_id, device_id, voltage, current, power_factor, frequency, power, energy, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        voltage = VALUES(voltage),
        current = VALUES(current),
        power_factor = VALUES(power_factor),
        frequency = VALUES(frequency),
        power = VALUES(power),
        energy = VALUES(energy),
        timestamp = NOW()
    `;

    // Query 2: Insert into energy_log
    const logQuery = `
      INSERT INTO energy_log 
        (user_id, device_id, voltage, current, power_factor, frequency, power, energy, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    // Run both queries
    const [liveResult] = await pool.query(liveQuery, [
      user_id,
      device_id,
      voltage,
      current,
      power_factor,
      frequency,
      power,
      energy,
    ]);

    const [logResult] = await pool.query(logQuery, [
      user_id,
      device_id,
      voltage,
      current,
      power_factor,
      frequency,
      power,
      energy,
    ]);

    res.status(201).json({
      message: "Energy data recorded successfully",
      live: liveResult,
      log: logResult,
    });
  } catch (error) {
    console.error("Error upserting energy data:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getEnergyData = async (req, res) => {
  const { user_id, device_id } = req.params; // values from URL
  try {
    const query = `SELECT * FROM live_energy_data WHERE user_id=? AND device_id=? ORDER BY timestamp DESC LIMIT 50`;
    const [rows] = await pool.query(query, [user_id, device_id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "No energy data found" });
    }

    res.json(rows);
  } catch (error) {
    console.error("Energy Query error:", error);
    res.status(500).json({ error: "Database error" });
  }
};

module.exports = { upsertEnergyData, getEnergyData };
