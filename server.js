const express = require("express");
const dotenv = require("dotenv");
const liveRoutes = require("./routes/live_data_route");
const fiveMinuteRoutes = require("./routes/five_minutes_route");
const hourlyRoutes = require("./routes/hourly_route");
const dailyRoutes = require("./routes/daily_route");

const { startFiveMinutesCron } = require("./event_functions/five_minutes");
const { startHourlyCron } = require("./event_functions/hourly");

dotenv.config();

const app = express();
app.use(express.json());

//
startFiveMinutesCron();
startHourlyCron();
// Routes
app.use("/api/live-data", liveRoutes);
app.use("/api/last-thirty-minutes", fiveMinuteRoutes);
app.use("/api/hourly", hourlyRoutes);
app.use("/api/daily", dailyRoutes);

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
