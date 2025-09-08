const express = require("express");
const { upsertEnergyData, getEnergyData } = require("../controllers/live_data_controller");

const router = express.Router();

router.put("/", upsertEnergyData);

router.get("/user_id/:user_id/device_id/:device_id", getEnergyData);

module.exports = router;
