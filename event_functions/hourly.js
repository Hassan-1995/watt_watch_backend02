// // /event_functions/hourly.js
// const cron = require("node-cron");
// const db = require("../config/db");

// function startHourlyCron() {
//   // Run every hour at minute 0
//   cron.schedule("0 * * * *", () => {
//     console.log("⏰ Running hourly aggregation...");

//     // 1️⃣ Insert last full hour (e.g., from 13:00–14:00 when cron runs at 14:00)
//     const insertQuery = `
//       INSERT INTO energy_log_hourly (
//         user_id, device_id,
//         avg_voltage, avg_current, avg_power, total_energy,
//         avg_power_factor, avg_frequency,
//         start_time, end_time
//       )
//       SELECT
//         user_id,
//         device_id,
//         AVG(avg_voltage),
//         AVG(avg_current),
//         AVG(avg_power),
//         SUM(total_energy),
//         AVG(avg_power_factor),
//         AVG(avg_frequency),
//         MIN(start_time),
//         MAX(end_time)
//       FROM energy_log_five_minutes
//       WHERE end_time >= NOW() - INTERVAL 1 HOUR
//         AND end_time < NOW()
//       GROUP BY user_id, device_id
//     `;

//     // 2️⃣ Delete only rows older than 2 hours (safe buffer, nothing is lost before aggregation)
//     const deleteQuery = `
//       DELETE FROM energy_log_five_minutes
//       WHERE end_time < NOW() - INTERVAL 2 HOUR
//     `;

//     db.query(insertQuery, (err, result) => {
//       if (err) {
//         console.error("❌ Insert error (hourly):", err);
//         return;
//       }
//       console.log(
//         `✅ Archived ${result.affectedRows} rows to energy_log_hourly`
//       );

//       db.query(deleteQuery, (err2, result2) => {
//         if (err2) {
//           console.error("❌ Delete error (five_minutes cleanup):", err2);
//         } else {
//           console.log(
//             `🗑️ Deleted ${result2.affectedRows} old rows from energy_log_five_minutes`
//           );
//         }
//       });
//     });
//   });
// }

// module.exports = { startHourlyCron };

// /event_functions/hourly.js
const cron = require("node-cron");
const db = require("../config/db");

function startHourlyCron() {
  cron.schedule("0 * * * *", async () => {
    console.log("⏰ Running hourly aggregation...");

    // ========== 1️⃣ HOURLY AGGREGATION ==========
    const insertHourly = `
      INSERT INTO energy_log_hourly (
        user_id, device_id,
        avg_voltage, avg_current, avg_power, total_energy,
        avg_power_factor, avg_frequency,
        start_time, end_time
      )
      SELECT
        user_id,
        device_id,
        AVG(avg_voltage),
        AVG(avg_current),
        AVG(avg_power),
        SUM(total_energy),
        AVG(avg_power_factor),
        AVG(avg_frequency),
        MIN(start_time),
        MAX(end_time)
      FROM energy_log_five_minutes
      WHERE end_time >= NOW() - INTERVAL 1 HOUR
        AND end_time < NOW()
      GROUP BY user_id, device_id
    `;

    const deleteFiveMin = `
      DELETE FROM energy_log_five_minutes
      WHERE end_time < NOW() - INTERVAL 2 HOUR
    `;

    try {
      const [hourlyResult] = await db.promise().query(insertHourly);
      console.log(
        `✅ Archived ${hourlyResult.affectedRows} rows to energy_log_hourly`
      );

      const [deleteResult] = await db.promise().query(deleteFiveMin);
      console.log(
        `🗑️ Deleted ${deleteResult.affectedRows} old rows from energy_log_five_minutes`
      );
    } catch (err) {
      console.error("❌ Hourly aggregation error:", err);
      return; // stop here if hourly failed
    }

    // ========== 2️⃣ DAILY AGGREGATION ==========
    const now = new Date();
    if (now.getHours() === 0) {
      console.log("📅 Running daily aggregation...");

      const insertDaily = `
        INSERT INTO energy_log_daily (
          user_id, device_id,
          avg_voltage, avg_current, avg_power, total_energy,
          avg_power_factor, avg_frequency,
          start_time, end_time
        )
        SELECT
          user_id,
          device_id,
          AVG(avg_voltage),
          AVG(avg_current),
          AVG(avg_power),
          SUM(total_energy),
          AVG(avg_power_factor),
          AVG(avg_frequency),
          MIN(start_time),
          MAX(end_time)
        FROM energy_log_hourly
        WHERE end_time >= CURDATE() - INTERVAL 1 DAY
          AND end_time < CURDATE()
        GROUP BY user_id, device_id
      `;

      try {
        const [dailyResult] = await db.promise().query(insertDaily);
        console.log(
          `✅ Archived ${dailyResult.affectedRows} rows to energy_log_daily`
        );
      } catch (err) {
        console.error("❌ Daily aggregation error:", err);
      }
    }

    // ========== 3️⃣ MONTHLY AGGREGATION ==========
    if (now.getDate() === 1 && now.getHours() === 0) {
      console.log("🗓️ Running monthly aggregation...");

      const insertMonthly = `
        INSERT INTO energy_log_monthly (
          user_id, device_id,
          avg_voltage, avg_current, avg_power, total_energy,
          avg_power_factor, avg_frequency,
          start_time, end_time
        )
        SELECT
          user_id,
          device_id,
          AVG(avg_voltage),
          AVG(avg_current),
          AVG(avg_power),
          SUM(total_energy),
          AVG(avg_power_factor),
          AVG(avg_frequency),
          MIN(start_time),
          MAX(end_time)
        FROM energy_log_daily
        WHERE end_time >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
          AND end_time < CURDATE()
        GROUP BY user_id, device_id
      `;

      try {
        const [monthlyResult] = await db.promise().query(insertMonthly);
        console.log(
          `✅ Archived ${monthlyResult.affectedRows} rows to energy_log_monthly`
        );
      } catch (err) {
        console.error("❌ Monthly aggregation error:", err);
      }
    }
  });
}

module.exports = { startHourlyCron };
