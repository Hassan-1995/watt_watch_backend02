// // /event_functions/five_minutes.js
// const cron = require("node-cron");
// const db = require("../config/db");

// function startFiveMinutesCron() {
//   //   cron.schedule("0 * * * *", () => {
//   cron.schedule("*/5 * * * *", () => {
//     console.log("⏰ Running five minutes aggregation...");

//     const insertQuery = `
//       INSERT INTO energy_log_five_minutes (
//         user_id, device_id,
//         avg_voltage, avg_current, avg_power, total_energy,
//         avg_power_factor, avg_frequency,
//         start_time, end_time
//       )
//       SELECT
//         user_id,
//         device_id,
//         AVG(voltage),
//         AVG(current),
//         AVG(power),
//         SUM(energy),
//         AVG(power_factor),
//         AVG(frequency),
//         MIN(timestamp),
//         MAX(timestamp)
//       FROM energy_log
//       WHERE timestamp >= NOW() - INTERVAL 5 MINUTE
//       GROUP BY user_id, device_id
//     `;

//     const deleteQuery = `
//         DELETE FROM energy_log
//         WHERE timestamp < NOW() - INTERVAL 10 MINUTE;
//     `;

//     db.query(insertQuery, (err, result) => {
//       if (err) {
//         console.error("❌ Insert error:", err);
//         return;
//       }
//       console.log(
//         `✅ Archived ${result.affectedRows} rows to energy_log_five_minutes`
//       );

//       db.query(deleteQuery, (err2, result2) => {
//         if (err2) {
//           console.error("❌ Delete error:", err2);
//         } else {
//           console.log(
//             `🗑️ Deleted ${result2.affectedRows} old rows from energy_log`
//           );
//         }
//       });
//     });
//   });
// }

// module.exports = { startFiveMinutesCron };

// /event_functions/five_minutes.js
const cron = require("node-cron");
const db = require("../config/db");

function startFiveMinutesCron() {
  cron.schedule("*/5 * * * *", async () => {
    console.log("⏰ Running five minutes aggregation...");

    const insertQuery = `
      INSERT INTO energy_log_five_minutes (
        user_id, device_id,
        avg_voltage, avg_current, avg_power, total_energy,
        avg_power_factor, avg_frequency,
        start_time, end_time
      )
      SELECT
        user_id,
        device_id,
        AVG(voltage),
        AVG(current),
        AVG(power),
        SUM(energy),
        AVG(power_factor),
        AVG(frequency),
        MIN(timestamp),
        MAX(timestamp)
      FROM energy_log
      WHERE timestamp >= NOW() - INTERVAL 5 MINUTE
      GROUP BY user_id, device_id
    `;

    const deleteQuery = `
      DELETE FROM energy_log
      WHERE timestamp < NOW() - INTERVAL 10 MINUTE;
    `;

    try {
      // ✅ Use async/await (no callbacks)
      const [insertResult] = await db.query(insertQuery);
      console.log(
        `✅ Archived ${insertResult.affectedRows} rows to energy_log_five_minutes`
      );

      const [deleteResult] = await db.query(deleteQuery);
      console.log(
        `🗑️ Deleted ${deleteResult.affectedRows} old rows from energy_log`
      );
    } catch (err) {
      console.error("❌ Aggregation error:", err);
    }
  });
}

module.exports = { startFiveMinutesCron };
